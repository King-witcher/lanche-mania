import type { Container } from "pixi.js";
import type { CharacterKey } from "@/modules/catalog";
import type { HallGuest } from "../../state/hall-guests";
import { artOf } from "../actor-art";
import type { Street } from "../backdrop/backdrop";
import type { Chat } from "../chat/chat";
import type { Door } from "../door/door";
import { handleSpot, isClearOfDoor } from "../door/door-shape";
import { cellKey, isInsideGrid, type Cell } from "../iso";
import { ActorSprite } from "./actor-sprite";
import { Arrivals, type Arrival } from "./arrivals";
import { Bike } from "./bike";
import { startBikeArrival, startBikeDeparture } from "./bike-trip";
import { Cast } from "./cast";
import { Customer, type CustomerState } from "./customer";
import type { Seat } from "./hall-layout";
import { hasFood, insideDoor, isSameCell, type HallEvents, type HallMood } from "./hall-mood";
import { findPath } from "./pathfinding";
import { TaxiStand } from "./taxi-stand";
import { startArrival, startDeparture } from "./trip";
import { Walker } from "./walker";

const EATING_MS = 10_000;
const HAPPY_MS = 2_000;
/** They say thanks once what they paid has risen out of the way. */
const THANKS_AFTER_MS = 1_800;
const SAD_LINGER_MS = 2_500;
/** They comment on the food after the first bites, and on its absence after "Sem comida!" rises. */
const REMARK_AFTER_MS = { enjoy: 4_000, noFood: 1_200 };
/** If no waiter can reach the table, the dish "arrives" anyway: the server already served it. */
const MAX_WAIT_MS = 25_000;
/** Placeholder bodies, used only when the customer art did not load. */
const CUSTOMER_COLORS = [0x6c8ebf, 0xe08e6d, 0x9b7fc7, 0x5fa88a, 0xd4a843, 0xc46a8a];

/** Not sitting in, nor walking to, a seat of the room. */
const SEATLESS: ReadonlySet<CustomerState> = new Set(["arriving", "knocking", "leaving", "exiting", "departing", "gone"]);
const GOING_OUT: ReadonlySet<CustomerState> = new Set(["leaving", "exiting"]);
const NOT_IN_YET: ReadonlySet<CustomerState> = new Set(["arriving", "knocking"]);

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
  ) {
    this.arrivals = new Arrivals(events.onSettled, missedShown);
    this.stand = new TaxiStand(() => street.hail("leave"));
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
    const seats = new Set(mood.layout.seats.map(seatSpot));
    for (const customer of this.everyone) {
      // The seat is gone or was moved away from under them.
      if (customer.seat && !seats.has(seatSpot(customer.seat)) && !SEATLESS.has(customer.state)) this.leave(customer, mood);
    }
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
    const arrival = this.arrivals.next(deltaMs, () => this.freeSeat(mood));
    if (arrival) this.spawn(arrival, mood);
    for (const customer of this.everyone) this.update(customer, mood, deltaMs);
    this.removeGone();
  }

  /** The dish is on the table, and they start eating. */
  serve(customer: Customer): void {
    customer.setState("eating");
    customer.sprite.setBubble(null);
    customer.putPlate(this.room);
  }

  destroy(): void {
    for (const customer of this.everyone) this.dispose(customer);
    this.everyone = [];
  }

  private spawn({ seat, guest }: Arrival, mood: HallMood): void {
    const keys = this.lastDishKeys;
    const dishKey = guest?.recipeKey ?? keys[Math.floor(Math.random() * keys.length)] ?? null;
    const present = new Set([...this.everyone.map((c) => c.character.key), ...this.avatars()]);
    // Who only looks in never gets to order: no dish brought them.
    const character = this.cast.next(present, seat ? dishKey : null);
    const color = CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)];
    const sprite = new ActorSprite({ art: artOf(character), bodyColor: color });
    const walker = new Walker({ x: mood.door.x - 0.4, y: mood.door.y + 0.5 });
    const bike = character.travels === "bike" ? new Bike(this.street.layer, mood.door) : null;
    const trip = bike
      ? startBikeArrival({ sprite, walker }, mood.door, this.street.layer, bike)
      : startArrival({ sprite, walker }, mood.door, this.street);
    this.everyone.push(new Customer({ character, sprite, walker, seat, dishKey, guest, bike, trip }));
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
        return this.chat.arrived(customer);
      case "waiting":
        sprite.setBubble({ kind: "order", recipeKey: customer.dishKey });
        if (customer.timerMs > MAX_WAIT_MS) this.serve(customer);
        return;
      case "eating":
        if (customer.hasJustPassed(REMARK_AFTER_MS.enjoy, deltaMs)) this.chat.remark(customer, "enjoy");
        if (customer.timerMs <= EATING_MS) return;
        customer.setState("happy");
        return this.pay(customer);
      case "happy":
        sprite.setBubble({ kind: "happy" });
        if (customer.hasJustPassed(THANKS_AFTER_MS, deltaMs)) this.chat.leaving(customer);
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

  private freeSeat(mood: HallMood): Seat | null {
    const taken = new Set(this.everyone.map((c) => c.seat?.id));
    const free = mood.layout.seats.filter((seat) => !taken.has(seat.id));
    return free.length === 0 ? null : free[Math.floor(Math.random() * free.length)];
  }

  /** Through the open door, from the street into the room. */
  private comeIn(customer: Customer, mood: HallMood): void {
    const { seat } = customer;
    if (seat && !mood.layout.seats.some((s) => seatSpot(s) === seatSpot(seat))) {
      // Sold or moved while they were on the way: any other seat will do.
      customer.seat = null;
      customer.seat = this.freeSeat(mood);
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

const seatSpot = ({ id, chair, table }: Seat) => `${id}|${chair.x},${chair.y}|${table.x},${table.y}`;
