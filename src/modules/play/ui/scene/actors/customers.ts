import type { Container } from "pixi.js";
import type { CharacterKey, CustomerCharacter } from "@/modules/catalog";
import type { HallGuest } from "../../state/hall-guests";
import { artOf } from "../actor-art";
import type { Street } from "../backdrop/backdrop";
import type { Chat } from "../chat/chat";
import type { Door } from "../door/door";
import { handleSpot, isClearOfDoor } from "../door/door-shape";
import { cellKey, isInsideGrid, type Cell } from "../iso";
import { ActorSprite } from "./actor-sprite";
import { Arrivals } from "./arrivals";
import { Bike } from "./bike";
import { startBikeArrival, startBikeDeparture } from "./bike-trip";
import { Cast } from "./cast";
import { chooseSeat } from "./choose-seat";
import { Customer, type CustomerState } from "./customer";
import { EATING_MS, HAPPY_MS, MAX_WAIT_MS } from "./diner";
import { areFriends } from "./friends";
import type { Seat } from "./hall-layout";
import { hasFood, insideDoor, isSameCell, type HallEvents, type HallMood } from "./hall-mood";
import { findPath } from "./pathfinding";
import { TaxiStand } from "./taxi-stand";
import { startArrival, startArrivalWith, startDeparture, type Arriving } from "./trip";
import { Walker } from "./walker";

/** They say thanks once what they paid has risen out of the way. */
const THANKS_AFTER_MS = 1_800;
const SAD_LINGER_MS = 2_500;
/** Done eating, they keep a friend company for up to this long: enough for one still on the way to sit down. */
const WITH_FRIEND_MS = 20_000;
/** They comment on the food after the first bites, and on its absence after "Sem comida!" rises. */
const REMARK_AFTER_MS = { enjoy: 4_000, noFood: 1_200 };
/** Placeholder bodies, used only when the customer art did not load. */
const CUSTOMER_COLORS = [0x6c8ebf, 0xe08e6d, 0x9b7fc7, 0x5fa88a, 0xd4a843, 0xc46a8a];

/** Not sitting in, nor walking to, a seat of the room. */
const SEATLESS: ReadonlySet<CustomerState> = new Set(["arriving", "knocking", "leaving", "exiting", "departing", "gone"]);
const GOING_OUT: ReadonlySet<CustomerState> = new Set(["leaving", "exiting"]);
const NOT_IN_YET: ReadonlySet<CustomerState> = new Set(["arriving", "knocking"]);

type Newcomer = {
  character: CustomerCharacter;
  seat: Seat | null;
  guest: HallGuest | null;
  dishKey: string | null;
  /** The way of the friend they come with. */
  arriving?: Arriving | null;
};

/** Everyone who came to eat, from the street to the table and back. */
export class Customers {
  private everyone: Customer[] = [];
  private mood: HallMood | null = null;
  private lastDishKeys: string[] = [];
  private hidden = false;
  private readonly arrivals: Arrivals;
  private readonly cast = new Cast();
  private readonly stand: TaxiStand;

  constructor(
    private readonly room: Container,
    private readonly street: Street,
    private readonly door: Door,
    private readonly chat: Chat,
    private readonly events: HallEvents,
    missedShown: number,
    /** Characters who are here as somebody's avatar. */
    private readonly avatars: () => readonly CharacterKey[],
    /** Chairs the players visiting sit on, by tile. */
    private readonly playersChairs: () => ReadonlySet<string>,
  ) {
    this.arrivals = new Arrivals(events.onSettled, missedShown);
    this.stand = new TaxiStand((vehicle) => street.hail(vehicle === "minibus" ? "leaveTogether" : "leave"));
  }

  get all(): readonly Customer[] {
    return this.everyone;
  }

  /** `resized`: the street was rebuilt for a bigger room, and the door moved with the wall. */
  setMood(mood: HallMood, resized: boolean): void {
    this.mood = mood;
    if (resized) this.followDoor(mood);
    // The sync that reports the customers may have emptied the counters they ate from.
    if (hasFood(mood)) this.lastDishKeys = mood.dishKeys;
    if (!mood.isOpen) this.settleThoseOutside();
    this.leaveLostSeats();
  }

  /** The seat was sold, moved away from under them or taken by a player: they pay and go. */
  leaveLostSeats(): void {
    const { mood } = this;
    if (!mood) return;
    const seats = this.seatsFor(mood);
    for (const customer of this.everyone) {
      if (customer.seat && !SEATLESS.has(customer.state) && !isAmong(seats, customer.seat)) this.leave(customer, mood);
    }
  }

  /** The chair on this tile or, when somebody has it, the closest free one. */
  freeSeatNear(cell: Cell): Seat | null {
    const free = this.mood ? this.freeSeats(this.mood) : [];
    const distance = ({ chair }: Seat) => Math.abs(chair.x - cell.x) + Math.abs(chair.y - cell.y);
    return free.reduce<Seat | null>((best, seat) => (best && distance(best) <= distance(seat) ? best : seat), null);
  }

  setHidden(hidden: boolean): void {
    this.hidden = hidden;
    for (const customer of this.everyone) customer.visible = !hidden;
    if (hidden) this.settleEveryone();
  }

  queueGuests(guests: readonly HallGuest[]): void {
    this.arrivals.queueGuests(guests);
    if (this.hidden) this.settleEveryone();
    else if (this.mood && !this.mood.isOpen) this.settleThoseOutside();
  }

  queueMissed(total: number): void {
    this.arrivals.queueMissed(total, this.mood);
  }

  tick(mood: HallMood, deltaMs: number): void {
    const isHere = (key: CharacterKey) => this.present().has(key);
    const arrival = this.arrivals.next(deltaMs, () => this.freeSeats(mood).length > 0, isHere);
    if (arrival?.guest) this.bringGuest(arrival.guest, mood);
    else if (arrival) this.bringMissed(mood);
    for (const customer of this.everyone) this.update(customer, mood, deltaMs);
    this.removeGone();
  }

  destroy(): void {
    for (const customer of this.everyone) this.dispose(customer);
    this.everyone = [];
  }

  /** Somebody who was served, now and then with a friend who was too. */
  private bringGuest(guest: HallGuest, mood: HallMood): void {
    const dishKey = this.dishOf(guest);
    const character = guest.characterKey
      ? this.cast.invite(guest.characterKey)
      : this.cast.next({ present: this.unavailable(), staying: this.staying(), dish: dishKey, stars: mood.stars });
    const { upcoming } = this.arrivals;
    const friendsDish = this.dishOf(upcoming);
    const canBringFriend = upcoming !== null && this.freeSeats(mood).length > 1;
    const present = this.unavailable().add(character.key);
    const friend = canBringFriend ? this.cast.friendOf(character.key, { present, dish: friendsDish, stars: mood.stars }) : null;
    const seat = this.seatFor(character.key, mood, friend !== null);
    const arriving = this.spawn({ character, seat, guest, dishKey }, mood);
    if (!friend) return;
    const friendsSeat = this.seatFor(friend.key, mood);
    this.spawn({ character: friend, seat: friendsSeat, guest: this.arrivals.bringAlong(), dishKey: friendsDish, arriving }, mood);
  }

  /** Who only looks in never gets to order: no dish brought them. */
  private bringMissed(mood: HallMood): void {
    const character = this.cast.next({ present: this.unavailable(), staying: this.staying(), stars: mood.stars });
    this.spawn({ character, seat: null, guest: null, dishKey: null }, mood);
  }

  /** Returns their way here, for a friend to share; a bike takes only one. */
  private spawn({ character, seat, guest, dishKey, arriving = null }: Newcomer, mood: HallMood): Arriving | null {
    const color = CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)];
    const sprite = new ActorSprite({ art: artOf(character), bodyColor: color });
    const walker = new Walker({ x: mood.door.x - 0.4, y: mood.door.y + 0.5 });
    const parts = { character, sprite, walker, seat, dishKey, guest };
    if (character.travels === "bike") {
      const bike = new Bike(this.street.layer, mood.door);
      this.everyone.push(new Customer({ ...parts, bike, trip: startBikeArrival(parts, mood.door, this.street.layer, bike) }));
      return null;
    }
    if (arriving) {
      this.everyone.push(new Customer({ ...parts, bike: null, trip: startArrivalWith(arriving, parts, this.street) }));
      return null;
    }
    const trip = startArrival(parts, mood.door, this.street);
    this.everyone.push(new Customer({ ...parts, bike: null, trip }));
    return trip;
  }

  /** A guest at a neighbor's comes without a dish: any one on the counters. */
  private dishOf(guest: HallGuest | null): string | null {
    const keys = this.lastDishKeys;
    return guest?.recipeKey ?? keys[Math.floor(Math.random() * keys.length)] ?? null;
  }

  private present(): Set<CharacterKey> {
    return new Set([...this.everyone.map((c) => c.character.key), ...this.avatars()]);
  }

  /** Nobody else can be them: they are here, or about to come. */
  private unavailable(): Set<CharacterKey> {
    return new Set([...this.present(), ...this.arrivals.expected]);
  }

  /** At a table or on the way to one: whoever comes now still finds them. */
  private staying(): Set<CharacterKey> {
    return new Set(this.everyone.filter((c) => c.seat).map((c) => c.character.key));
  }

  private update(customer: Customer, mood: HallMood, deltaMs: number): void {
    const { walker, sprite, trip } = customer;
    customer.step(deltaMs, this.room, this.street.layer);
    const cameIn = customer.state === "entering" || customer.state === "sad";
    if (cameIn && (walker.arrived || isClearOfDoor(walker.pos, mood.door))) this.door.done(customer);

    switch (customer.state) {
      case "arriving":
        if (!trip?.step(deltaMs)) return;
        customer.trip = null;
        return customer.setState("knocking");
      case "knocking":
        // Found the door closed.
        if (!mood.isOpen) return this.goAway(customer, mood);
        // Came to find no food, but the player refilled a counter meanwhile: no complaint to make.
        if (!customer.seat && hasFood(mood)) return this.goAway(customer, mood);
        if (this.door.pass(customer)) this.comeIn(customer, mood);
        return;
      case "entering":
        if (!walker.arrived) return;
        customer.setState("waiting");
        return customer.guest?.characterKey ? this.chat.announce(customer) : this.chat.arrived(customer);
      case "waiting":
        sprite.setBubble({ kind: "order", recipeKey: customer.dishKey });
        if (customer.timerMs > MAX_WAIT_MS) customer.serve(this.room);
        return;
      case "eating":
        if (customer.hasJustPassed(REMARK_AFTER_MS.enjoy, deltaMs)) this.chat.remark(customer, "enjoy");
        if (customer.timerMs <= EATING_MS) return;
        customer.setState("happy");
        customer.isCharmed = Math.random() < mood.charm;
        return this.pay(customer);
      case "happy":
        if (this.waitsForFriend(customer, mood)) {
          customer.lingeredMs += deltaMs;
          customer.timerMs = 0;
          return;
        }
        sprite.setBubble({ kind: customer.isCharmed ? "charmed" : "happy" });
        if (customer.hasJustPassed(THANKS_AFTER_MS, deltaMs)) {
          if (customer.isCharmed) this.chat.charmed(customer);
          else this.chat.leaving(customer);
        }
        if (customer.timerMs > HAPPY_MS && !this.chat.isTalking(customer)) this.leave(customer, mood);
        return;
      case "sad":
        if (!walker.arrived) {
          customer.timerMs = 0;
          return;
        }
        if (sprite.setBubble({ kind: "sad" })) this.events.onNoFood(sprite.overhead);
        if (customer.hasJustPassed(REMARK_AFTER_MS.noFood, deltaMs)) this.chat.remark(customer, "noFood");
        if (customer.timerMs > SAD_LINGER_MS && !this.chat.isTalking(customer)) this.leave(customer, mood);
        return;
      case "leaving":
        if (!walker.arrived) return;
        walker.heading = { x: -1, y: 0 };
        if (!this.door.pass(customer)) return;
        customer.setState("exiting");
        return walker.walk([{ x: mood.door.x - 1, y: mood.door.y }]);
      case "exiting":
        if (walker.arrived) this.goAway(customer, mood);
        return;
      case "departing":
        if (trip?.step(deltaMs)) customer.setState("gone");
        return;
      case "gone":
        return;
    }
  }

  /** Only before the goodbyes, and never while somebody needs the seat. */
  private waitsForFriend(customer: Customer, mood: HallMood): boolean {
    if (!mood.isOpen || customer.timerMs >= THANKS_AFTER_MS || customer.lingeredMs >= WITH_FRIEND_MS) return false;
    const { key } = customer.character;
    const hasFriend = this.everyone.some((c) => c.seat && c.state !== "happy" && areFriends(c.character.key, key));
    return hasFriend && this.freeSeats(mood).length > 0;
  }

  private freeSeats(mood: HallMood): Seat[] {
    const taken = new Set(this.everyone.map((c) => c.seat?.id));
    return this.seatsFor(mood).filter((seat) => !taken.has(seat.id));
  }

  /** The seats of the room, but for the ones of players. */
  private seatsFor({ layout }: HallMood): Seat[] {
    const players = this.playersChairs();
    return layout.seats.filter(({ chair }) => !players.has(cellKey(chair)));
  }

  private seatFor(key: CharacterKey, mood: HallMood, inPair = false): Seat | null {
    const friends = this.everyone.flatMap((c) => (c.seat && areFriends(c.character.key, key) ? [c.seat] : []));
    return chooseSeat(this.freeSeats(mood), { friends, inPair });
  }

  /** Through the open door, from the street into the room. */
  private comeIn(customer: Customer, mood: HallMood): void {
    const { seat } = customer;
    if (seat && !isAmong(this.seatsFor(mood), seat)) {
      // Sold, moved or taken by a player while they were on the way: any other seat will do.
      customer.seat = null;
      customer.seat = this.seatFor(customer.character.key, mood);
      if (!customer.seat) {
        this.settle(customer);
        return this.goAway(customer, mood);
      }
    }
    customer.setState(customer.seat ? "entering" : "sad");
    const target = customer.seat?.chair ?? this.lookAroundSpot(mood);
    const inside = insideDoor(mood);
    customer.walker.walk([inside, ...findPath(inside, target, mood.layout.size, mood.layout.blocked)]);
  }

  /** Where someone without food stops to look around: near the door, off anyone else's spot. */
  private lookAroundSpot({ door, layout }: HallMood): Cell {
    const spots = [2, 1, 3].flatMap((x) => [0, -1, 1, -2].map((dy) => ({ x, y: door.y + dy })));
    const isFree = (cell: Cell) =>
      isInsideGrid(cell, layout.size) && !layout.blocked.has(cellKey(cell)) && !this.everyone.some((c) => isSameCell(c.walker.destination, cell));
    return spots.find(isFree) ?? { x: 2, y: door.y };
  }

  /** Up from the table, or done looking around: to the door. */
  private leave(customer: Customer, mood: HallMood): void {
    this.settle(customer);
    customer.setState("leaving");
    // Free for the next one while they wait for a car outside.
    customer.seat = null;
    customer.sprite.setBubble(null);
    customer.clearPlate();
    const { size, blocked } = mood.layout;
    const from = isInsideGrid(customer.walker.cell, size) ? customer.walker.cell : mood.door;
    customer.walker.walk([...findPath(from, insideDoor(mood), size, blocked), handleSpot(mood.door)]);
  }

  /** Back to the street: they stop using the door and head for a car, or home on foot. */
  private goAway(customer: Customer, mood: HallMood): void {
    this.door.done(customer);
    customer.setState("departing");
    customer.trip = customer.bike
      ? startBikeDeparture(customer, mood.door, this.street.layer, customer.bike)
      : startDeparture(customer, mood.door, this.street, this.stand);
  }

  private pay(customer: Customer): void {
    const reward = customer.guest?.pays;
    if (reward) this.events.onPaid(reward, customer.sprite.overhead);
    this.settle(customer);
  }

  /** The server already has this sale: whatever happens to the customer here, their money counts once. */
  private settle(customer: Customer): void {
    if (!customer.guest) return;
    this.events.onSettled(customer.guest.id);
    customer.guest = null;
  }

  /** The café closed before they came in. The server had already sold to them, so their money counts now. */
  private settleThoseOutside(): void {
    for (const customer of this.everyone) if (NOT_IN_YET.has(customer.state)) this.settle(customer);
    this.arrivals.settleGuests();
  }

  private settleEveryone(): void {
    for (const customer of this.everyone) this.settle(customer);
    this.arrivals.settleGuests();
  }

  /** Whoever was on the old street is gone with it; whoever was heading out needs a new way. */
  private followDoor(mood: HallMood): void {
    for (const customer of this.everyone) if (customer.isOutside) customer.setState("gone");
    this.removeGone();
    for (const customer of this.everyone) {
      customer.bike?.place(mood.door);
      if (GOING_OUT.has(customer.state)) this.leave(customer, mood);
    }
  }

  private removeGone(): void {
    const gone = this.everyone.filter((c) => c.state === "gone");
    if (gone.length === 0) return;
    for (const customer of gone) {
      this.settle(customer);
      this.dispose(customer);
    }
    this.everyone = this.everyone.filter((c) => c.state !== "gone");
  }

  private dispose(customer: Customer): void {
    this.door.done(customer);
    customer.destroy();
  }
}

const isAmong = (seats: readonly Seat[], seat: Seat) => seats.some((other) => seatSpot(other) === seatSpot(seat));
const seatSpot = ({ id, chair, table }: Seat) => `${id}|${chair.x},${chair.y}|${table.x},${table.y}`;
