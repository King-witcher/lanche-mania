import type { Container } from "pixi.js";
import type { Character } from "@/modules/catalog";
import { dishView } from "../dish-art";
import type { HallGuest } from "../../state/hall-guests";
import { cellKey, isInsideGrid, type Cell, type Point } from "../iso";
import { artOf, waiterCharacter } from "../actor-art";
import { Chat, type ChatPerson } from "../chat/chat";
import type { SpeechLayer } from "../chat/speech-layer";
import type { Door } from "../door/door";
import { handleSpot, isClearOfDoor } from "../door/door-shape";
import { ActorSprite } from "./actor-sprite";
import { Bike } from "./bike";
import { startBikeArrival, startBikeDeparture } from "./bike-trip";
import { Cast } from "./cast";
import { plateSpot, type HallLayout, type Seat } from "./hall-layout";
import { MissedQueue } from "./missed-queue";
import { findPath } from "./pathfinding";
import type { Street } from "../backdrop/backdrop";
import { TaxiStand } from "./taxi-stand";
import { startArrival, startDeparture, type Trip } from "./trip";
import { Walker } from "./walker";

/**
 * COSMETIC customers and waiters. The server simulates the real flow; this
 * replays the customers the last sync reported (served and missed), so what
 * the player sees matches the counters and coins. It never changes game state:
 * settling a guest only lets the HUD count money the server already credited.
 */
export type HallMood = {
  layout: HallLayout;
  door: Cell;
  waiters: readonly { name: string }[];
  /** Recipes on the counters, for guests who come without a dish. */
  dishKeys: string[];
};

export type HallEvents = {
  /** Finished eating: what they paid, and where it rises from. */
  onPaid: (reward: { coins: number; xp: number }, at: Point) => void;
  /** Found no food. */
  onNoFood: (at: Point) => void;
  /** Exactly once per guest, paid on screen or not. */
  onSettled: (guestId: string) => void;
};

/** Guests waiting for a seat. Past this the hall cannot keep up: the oldest pay without showing up. */
const MAX_PENDING_GUESTS = 8;
const SPAWN_GAP_MS = 2_500;
const IDLE_CHECK_MS = 500;
const PICKUP_MS = 600;
const EATING_MS = 10_000;
const HAPPY_MS = 2_000;
/** They say thanks once what they paid has risen out of the way. */
const THANKS_AFTER_MS = 1_800;
const SAD_LINGER_MS = 2_500;
/** They comment on the food after the first bites, and on its absence after "Sem comida!" rises. */
const REMARK_AFTER_MS = { enjoy: 4_000, noFood: 1_200 };
/** If no waiter can reach the table, the dish "arrives" anyway: the server already served it. */
const MAX_WAIT_MS = 25_000;
const SEATED_LIFT = 6;
/** Small enough for four on a table. */
const PLATE_WIDTH = 16;
/** Placeholder bodies, used only when the customer art did not load. */
const CUSTOMER_COLORS = [0x6c8ebf, 0xe08e6d, 0x9b7fc7, 0x5fa88a, 0xd4a843, 0xc46a8a];

/**
 * `arriving` and `departing` happen on the street, between a car and the door;
 * `knocking` and `exiting` at the door, waiting for it to open or going out through it.
 */
type CustomerState =
  | "arriving" | "knocking" | "entering" | "waiting" | "eating" | "happy" | "sad" | "leaving" | "exiting" | "departing" | "gone";

type Customer = {
  character: Character;
  sprite: ActorSprite;
  walker: Walker;
  state: CustomerState;
  seat: Seat | null;
  timerMs: number;
  dishKey: string | null;
  /** Their unsettled bill; null once settled, or when they never got food. */
  guest: HallGuest | null;
  plate: Container | null;
  trip: Trip | null;
  bike: Bike | null;
};

type WaiterTask = { customer: Customer; phase: "fetching" | "picking" | "delivering"; timerMs: number };

type Waiter = { character: Character; sprite: ActorSprite; walker: Walker; task: WaiterTask | null; homeIndex: number };

export class ActorLayer {
  private mood: HallMood | null = null;
  private customers: Customer[] = [];
  private waiters: Waiter[] = [];
  private pendingGuests: HallGuest[] = [];
  /** Guests of the last update: each walks in only the first time it is seen. */
  private knownGuests: ReadonlySet<string> = new Set();
  private readonly missed: MissedQueue;
  private untilSpawnMs = 1_000;
  private lastDishKeys: string[] = [];
  private hidden = false;
  private pointer: Point | null = null;
  private readonly stand: TaxiStand;
  private readonly cast = new Cast();
  private readonly chat: Chat;

  constructor(
    private readonly parent: Container,
    private readonly street: Street,
    private readonly door: Door,
    private readonly speech: SpeechLayer,
    private readonly events: HallEvents,
    missedShown: number,
  ) {
    this.missed = new MissedQueue(missedShown);
    this.chat = new Chat(speech.say);
    this.stand = new TaxiStand(() => street.hail("leave"));
  }

  setMood(mood: HallMood): void {
    const resized = this.mood !== null && this.mood.layout.size !== mood.layout.size;
    if (resized) this.clearStreet();
    this.mood = mood;
    // The door moved with the wall: whoever was heading out needs a new way.
    if (resized) {
      for (const customer of this.customers) {
        customer.bike?.place(mood.door);
        if (GOING_OUT.has(customer.state)) this.leave(customer);
      }
    }
    // The sync that reports the customers may have emptied the counters they ate from.
    if (mood.dishKeys.length > 0) this.lastDishKeys = mood.dishKeys;
    this.syncWaiters(mood);
    const seats = new Set(mood.layout.seats.map(seatSpot));
    for (const customer of this.customers) {
      // The seat is gone or was moved away from under them.
      if (customer.seat && !seats.has(seatSpot(customer.seat)) && !OUTSIDE.has(customer.state)) this.leave(customer);
    }
  }

  /** Editing the layout: people step out of the way and the hall pauses, so nobody keeps the player's money waiting. */
  setHidden(hidden: boolean): void {
    if (hidden === this.hidden) return;
    this.hidden = hidden;
    for (const { sprite } of [...this.customers, ...this.waiters]) sprite.container.visible = !hidden;
    for (const { plate } of this.customers) if (plate) plate.visible = !hidden;
    if (!hidden) return;
    this.settleEveryone();
    this.chat.stop();
    this.speech.showName(null);
  }

  /** Where the mouse is, in the world: whoever is under it shows their name. */
  setPointer(point: Point | null): void {
    this.pointer = point;
  }

  queueGuests(guests: readonly HallGuest[]): void {
    const known = this.knownGuests;
    this.knownGuests = new Set(guests.map((guest) => guest.id));
    this.pendingGuests.push(...guests.filter((guest) => !known.has(guest.id)));
    while (this.pendingGuests.length > MAX_PENDING_GUESTS) this.events.onSettled(this.pendingGuests.shift()!.id);
    if (this.hidden) this.settleEveryone();
  }

  /** Running total since the screen opened. Call after `setMood`: it knows whether there is food by now. */
  queueMissed(total: number): void {
    this.missed.update(total, this.mood !== null && hasFood(this.mood));
  }

  tick(deltaMs: number): void {
    const mood = this.mood;
    if (!mood || this.hidden) return;
    this.door.step(deltaMs);
    this.spawn(mood, deltaMs);
    for (const customer of this.customers) this.updateCustomer(customer, deltaMs);
    for (const waiter of this.waiters) this.updateWaiter(waiter, mood, deltaMs);
    this.removeGone();
    this.talk(deltaMs);
  }

  destroy(): void {
    this.chat.stop();
    for (const customer of this.customers) this.dispose(customer);
    for (const waiter of this.waiters) waiter.sprite.destroy();
    this.customers = [];
    this.waiters = [];
  }

  private talk(deltaMs: number): void {
    const settled = this.customers.filter(isSettledIn);
    const chatty = settled.filter(({ state }) => state !== "sad");
    this.chat.tick(deltaMs, { around: [...settled, ...this.waiters], chatty: [...chatty, ...this.waiters] });
    this.speech.showName(this.pointer && this.personAt(this.pointer));
  }

  private personAt(point: Point): ChatPerson | null {
    const hit = [...this.customers, ...this.waiters].filter(({ sprite }) => sprite.contains(point));
    return hit.sort((a, b) => b.sprite.container.zIndex - a.sprite.container.zIndex)[0] ?? null;
  }

  private spawn(mood: HallMood, deltaMs: number): void {
    this.untilSpawnMs -= deltaMs;
    if (this.untilSpawnMs > 0) return;
    this.untilSpawnMs = IDLE_CHECK_MS;

    const seat = this.pendingGuests.length > 0 ? this.freeSeat(mood) : null;
    if (seat) {
      this.spawnCustomer(mood, seat, this.pendingGuests.shift()!);
      this.untilSpawnMs = SPAWN_GAP_MS * (0.7 + Math.random() * 0.6);
    } else if (this.missed.take()) {
      this.spawnCustomer(mood, null, null);
      this.untilSpawnMs = SPAWN_GAP_MS;
    }
  }

  private freeSeat(mood: HallMood): Seat | null {
    const taken = new Set(this.customers.map((c) => c.seat?.id));
    const free = mood.layout.seats.filter((seat) => !taken.has(seat.id));
    return free.length === 0 ? null : free[Math.floor(Math.random() * free.length)];
  }

  /** Someone coming to the café; without a `seat`, they only look in and leave sad. */
  private spawnCustomer(mood: HallMood, seat: Seat | null, guest: HallGuest | null): void {
    const keys = this.lastDishKeys;
    const dishKey = guest?.recipeKey ?? keys[Math.floor(Math.random() * keys.length)] ?? null;
    const present = new Set(this.customers.map((c) => c.character.key));
    // Who only looks in never gets to order: no dish brought them.
    const character = this.cast.next(present, seat ? dishKey : null);
    const color = CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)];
    const sprite = new ActorSprite({ art: artOf(character), bodyColor: color });
    const walker = new Walker({ x: mood.door.x - 0.4, y: mood.door.y + 0.5 });
    const bike = character.travels === "bike" ? new Bike(this.street.layer, mood.door) : null;
    const trip = bike
      ? startBikeArrival({ sprite, walker }, mood.door, this.street.layer, bike)
      : startArrival({ sprite, walker }, mood.door, this.street);
    const customer: Customer = { character, sprite, walker, state: "arriving", seat, timerMs: 0, dishKey, guest, plate: null, trip, bike };
    this.customers.push(customer);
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
    this.setState(customer, customer.seat ? "entering" : "sad");
    const target = customer.seat?.chair ?? this.lookAroundSpot(mood);
    const inside = insideDoor(mood);
    customer.walker.walk([inside, ...findPath(inside, target, mood.layout.size, mood.layout.blocked)]);
  }

  /** Where someone without food stops to look around: near the door, off anyone else's spot. */
  private lookAroundSpot({ door, layout }: HallMood): Cell {
    const spots = [2, 1, 3].flatMap((x) => [0, -1, 1, -2].map((dy) => ({ x, y: door.y + dy })));
    const isFree = (cell: Cell) =>
      isInsideGrid(cell, layout.size) && !layout.blocked.has(cellKey(cell)) && !this.customers.some((c) => isSameCell(c.walker.destination, cell));
    return spots.find(isFree) ?? { x: 2, y: door.y };
  }

  /** Back to the street: they stop using the door and head for a car, or home on foot. */
  private goAway(customer: Customer, mood: HallMood): void {
    this.door.done(customer);
    this.setState(customer, "departing");
    customer.trip = customer.bike
      ? startBikeDeparture(customer, mood.door, this.street.layer, customer.bike)
      : startDeparture(customer, mood.door, this.street, this.stand);
  }

  /** The street was rebuilt for a bigger room: whoever was on it is gone with it. */
  private clearStreet(): void {
    for (const customer of this.customers) if (isOutside(customer)) this.setState(customer, "gone");
    this.removeGone();
  }

  private updateCustomer(customer: Customer, deltaMs: number): void {
    customer.walker.step(deltaMs);
    // Outside is drawn behind the wall: they only show through the open door.
    const layer = isOutside(customer) ? this.street.layer : this.parent;
    if (customer.sprite.container.parent !== layer) layer.addChild(customer.sprite.container);
    const seated = customer.walker.arrived && ["waiting", "eating", "happy"].includes(customer.state);
    if (seated && customer.seat) {
      const { table, chair } = customer.seat;
      const toTable = { x: table.x - chair.x, y: table.y - chair.y };
      const backToViewer = toTable.x < 0 || toTable.y < 0;
      customer.sprite.place(customer.walker.pos, { lift: SEATED_LIFT, behind: backToViewer });
      customer.sprite.animate(toTable, "sit", deltaMs);
    } else {
      customer.sprite.place(customer.walker.pos, { outdoors: isOutside(customer) });
      customer.sprite.animate(customer.walker.heading, customer.walker.arrived ? "idle" : "walk", deltaMs);
    }
    customer.timerMs += deltaMs;
    const { mood } = this;
    const cameIn = customer.state === "entering" || customer.state === "sad";
    if (mood && cameIn && (customer.walker.arrived || isClearOfDoor(customer.walker.pos, mood.door))) this.door.done(customer);

    switch (customer.state) {
      case "arriving":
        if (!customer.trip?.step(deltaMs)) return;
        customer.trip = null;
        this.setState(customer, "knocking");
        return;
      case "knocking":
        // Came to find no food, but the player refilled a counter meanwhile: no complaint to make.
        if (mood && !customer.seat && hasFood(mood)) return this.goAway(customer, mood);
        if (mood && this.door.pass(customer)) this.comeIn(customer, mood);
        return;
      case "entering":
        if (!customer.walker.arrived) return;
        this.setState(customer, "waiting");
        this.chat.arrived(customer);
        return;
      case "waiting":
        customer.sprite.setBubble({ kind: "order", recipeKey: customer.dishKey });
        if (customer.timerMs > MAX_WAIT_MS) this.serve(customer);
        return;
      case "eating":
        if (hasJustPassed(customer, REMARK_AFTER_MS.enjoy, deltaMs)) this.chat.remark(customer, "enjoy");
        if (customer.timerMs <= EATING_MS) return;
        this.setState(customer, "happy");
        this.pay(customer);
        return;
      case "happy":
        customer.sprite.setBubble({ kind: "happy" });
        if (hasJustPassed(customer, THANKS_AFTER_MS, deltaMs)) this.chat.leaving(customer);
        if (customer.timerMs > HAPPY_MS && !this.chat.isTalking(customer)) this.leave(customer);
        return;
      case "sad":
        if (!customer.walker.arrived) {
          customer.timerMs = 0;
          return;
        }
        if (customer.sprite.setBubble({ kind: "sad" })) this.events.onNoFood(customer.sprite.overhead);
        if (hasJustPassed(customer, REMARK_AFTER_MS.noFood, deltaMs)) this.chat.remark(customer, "noFood");
        if (customer.timerMs > SAD_LINGER_MS && !this.chat.isTalking(customer)) this.leave(customer);
        return;
      case "leaving":
        if (!customer.walker.arrived || !mood) return;
        customer.walker.heading = { x: -1, y: 0 };
        if (!this.door.pass(customer)) return;
        this.setState(customer, "exiting");
        customer.walker.walk([{ x: mood.door.x - 1, y: mood.door.y }]);
        return;
      case "exiting":
        if (mood && customer.walker.arrived) this.goAway(customer, mood);
        return;
      case "departing":
        if (customer.trip?.step(deltaMs)) this.setState(customer, "gone");
        return;
      case "gone":
        return;
    }
  }

  private setState(customer: Customer, state: CustomerState): void {
    customer.state = state;
    customer.timerMs = 0;
  }

  /** The dish lands on the customer's side of the table, and they start eating. */
  private serve(customer: Customer): void {
    this.setState(customer, "eating");
    customer.sprite.setBubble(null);
    if (!customer.seat) return;
    const spot = plateSpot(customer.seat);
    const plate = dishView(customer.dishKey, PLATE_WIDTH);
    plate.position.set(spot.x, spot.y);
    plate.zIndex = spot.zIndex;
    plate.eventMode = "none";
    this.parent.addChild(plate);
    customer.plate = plate;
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

  private settleEveryone(): void {
    for (const customer of this.customers) this.settle(customer);
    // Those still on their way do not come: their money is already counted.
    for (const guest of this.pendingGuests.splice(0)) this.events.onSettled(guest.id);
  }

  private leave(customer: Customer): void {
    const mood = this.mood;
    this.settle(customer);
    this.setState(customer, "leaving");
    // Free for the next one while they wait for a car outside.
    customer.seat = null;
    customer.sprite.setBubble(null);
    customer.plate?.destroy();
    customer.plate = null;
    if (!mood) return;
    const { size, blocked } = mood.layout;
    const from = isInsideGrid(customer.walker.cell, size) ? customer.walker.cell : mood.door;
    customer.walker.walk([...findPath(from, insideDoor(mood), size, blocked), handleSpot(mood.door)]);
  }

  private updateWaiter(waiter: Waiter, mood: HallMood, deltaMs: number): void {
    waiter.walker.step(deltaMs);
    waiter.sprite.place(waiter.walker.pos);
    waiter.sprite.animate(waiter.walker.heading, waiter.walker.arrived ? "idle" : "walk", deltaMs);

    const task = waiter.task;
    if (task && (task.customer.state !== "waiting" || !task.customer.seat)) this.dropTask(waiter);
    if (!waiter.task) this.takeNextOrder(waiter, mood);
    if (waiter.task) this.advanceTask(waiter, waiter.task, mood, deltaMs);
    else this.goHome(waiter, mood);
  }

  /** The oldest waiting customer nobody is serving yet: walk to the counter for their dish. */
  private takeNextOrder(waiter: Waiter, mood: HallMood): void {
    const busy = new Set(this.waiters.map((w) => w.task?.customer));
    const customer = this.customers.find((c) => c.state === "waiting" && c.seat && !busy.has(c));
    if (!customer) return;
    waiter.task = { customer, phase: "fetching", timerMs: 0 };
    const homes = mood.layout.waiterHomes;
    const free = homes.filter((home) => !this.waiters.some((w) => w !== waiter && isSameCell(w.walker.destination, home)));
    const counter = nearest(waiter.walker.cell, free.length > 0 ? free : homes);
    waiter.walker.walk(findPath(waiter.walker.cell, counter, mood.layout.size, mood.layout.blocked));
  }

  private advanceTask(waiter: Waiter, task: WaiterTask, mood: HallMood, deltaMs: number): void {
    if (!waiter.walker.arrived) return;
    const { customer } = task;
    if (task.phase === "fetching") {
      task.phase = "picking";
      task.timerMs = 0;
    } else if (task.phase === "picking") {
      task.timerMs += deltaMs;
      if (task.timerMs < PICKUP_MS) return;
      task.phase = "delivering";
      waiter.sprite.setCarrying({ recipeKey: customer.dishKey });
      waiter.walker.walk(findPath(waiter.walker.cell, customer.seat!.serviceCell, mood.layout.size, mood.layout.blocked));
    } else {
      this.serve(customer);
      this.dropTask(waiter);
      this.chat.met(waiter, customer);
    }
  }

  private dropTask(waiter: Waiter): void {
    waiter.task = null;
    waiter.sprite.setCarrying(null);
  }

  private goHome(waiter: Waiter, mood: HallMood): void {
    if (!waiter.walker.arrived) return;
    const home = mood.layout.waiterHomes[waiter.homeIndex % mood.layout.waiterHomes.length];
    const here = waiter.walker.cell;
    if (here.x !== home.x || here.y !== home.y) {
      waiter.walker.walk(findPath(here, home, mood.layout.size, mood.layout.blocked));
    }
  }

  private syncWaiters(mood: HallMood): void {
    while (this.waiters.length < mood.waiters.length) {
      const homeIndex = this.waiters.length;
      const character = waiterCharacter(mood.waiters[homeIndex].name);
      const home = mood.layout.waiterHomes[homeIndex % mood.layout.waiterHomes.length];
      const sprite = new ActorSprite({ art: artOf(character), bodyColor: 0x3b2414, headColor: 0xe9b98f, apron: true });
      this.parent.addChild(sprite.container);
      this.waiters.push({ character, sprite, walker: new Walker({ x: home.x + 0.5, y: home.y + 0.5 }), task: null, homeIndex });
    }
    while (this.waiters.length > mood.waiters.length) this.waiters.pop()?.sprite.destroy();
  }

  private removeGone(): void {
    const gone = this.customers.filter((c) => c.state === "gone");
    if (gone.length === 0) return;
    for (const customer of gone) {
      this.settle(customer);
      this.dispose(customer);
    }
    this.customers = this.customers.filter((c) => !gone.includes(c));
  }

  private dispose(customer: Customer): void {
    customer.trip?.cancel();
    customer.bike?.destroy();
    this.door.done(customer);
    customer.plate?.destroy();
    customer.sprite.destroy();
  }
}

/** Not sitting in, nor walking to, a seat of the room. */
const OUTSIDE: ReadonlySet<CustomerState> = new Set(["arriving", "knocking", "leaving", "exiting", "departing", "gone"]);
const GOING_OUT: ReadonlySet<CustomerState> = new Set(["leaving", "exiting"]);

/** Where they stay for a while: at their table, or looking around for food. */
const isSettledIn = ({ state, walker }: Customer) => ["waiting", "eating", "happy", "sad"].includes(state) && walker.arrived;

/** True in the single tick in which their state gets this old. */
const hasJustPassed = ({ timerMs }: Customer, ageMs: number, deltaMs: number) => timerMs >= ageMs && timerMs - deltaMs < ageMs;

const hasFood = ({ dishKeys }: HallMood) => dishKeys.length > 0;

/** On the street side of the wall with the door. */
const isOutside = ({ walker }: Customer) => walker.pos.x < 0;

/** The first tile past the leaf's reach, so nobody walks through the open door; its own tile when that one is taken. */
function insideDoor({ door, layout }: HallMood): Cell {
  const inside = { x: door.x + 1, y: door.y };
  return layout.blocked.has(cellKey(inside)) || !isInsideGrid(inside, layout.size) ? door : inside;
}

const isSameCell = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

const seatSpot = ({ id, chair, table }: Seat) => `${id}|${chair.x},${chair.y}|${table.x},${table.y}`;

function nearest(from: Cell, cells: readonly Cell[]): Cell {
  let best = cells[0];
  for (const cell of cells) {
    const d = Math.abs(cell.x - from.x) + Math.abs(cell.y - from.y);
    if (d < Math.abs(best.x - from.x) + Math.abs(best.y - from.y)) best = cell;
  }
  return best;
}
