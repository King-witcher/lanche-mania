import { Graphics, type Container } from "pixi.js";
import { SCENE_COLORS } from "../colors";
import { depthOf, tileCenter, type Cell } from "../iso";
import { ActorSprite, drawPlate } from "./actor-sprite";
import type { HallLayout, Seat } from "./hall-layout";
import { findPath } from "./pathfinding";
import { Walker } from "./walker";

/**
 * COSMETIC customers and waiters. The server simulates the real flow; this
 * replays the customers the last sync reported (served and missed), so what
 * the player sees matches the counters and coins. It never changes game state.
 */
export type HallMood = {
  layout: HallLayout;
  door: Cell;
  waiterCount: number;
  /** Colors of the dishes on the counters, for the plates customers get. */
  dishColors: number[];
};

/** Visits reported by one sync, to be replayed by the scene. */
export type HallVisits = { served: number; missed: number };

// A long absence reports hundreds of customers: the toast tells the total,
// the hall shows only a handful.
const MAX_PENDING_SERVED = 8;
const MAX_PENDING_MISSED = 2;
const SPAWN_GAP_MS = 2_500;
const IDLE_CHECK_MS = 500;
const PICKUP_MS = 600;
const EATING_MS = 10_000;
const HAPPY_MS = 1_200;
const SAD_LINGER_MS = 2_500;
/** If no waiter can reach the table, the dish "arrives" anyway: the server already served it. */
const MAX_WAIT_MS = 25_000;
const SEATED_LIFT = 6;
const CUSTOMER_COLORS = [0x6c8ebf, 0xe08e6d, 0x9b7fc7, 0x5fa88a, 0xd4a843, 0xc46a8a];

type CustomerState = "entering" | "waiting" | "eating" | "happy" | "sad" | "leaving";

type Customer = {
  sprite: ActorSprite;
  walker: Walker;
  state: CustomerState;
  seat: Seat | null;
  timerMs: number;
  dishColor: number;
  plate: Graphics | null;
};

type WaiterTask = { customer: Customer; phase: "fetching" | "picking" | "delivering"; timerMs: number };

type Waiter = { sprite: ActorSprite; walker: Walker; task: WaiterTask | null; homeIndex: number };

export class ActorLayer {
  private mood: HallMood | null = null;
  private customers: Customer[] = [];
  private waiters: Waiter[] = [];
  private pendingServed = 0;
  private pendingMissed = 0;
  private untilSpawnMs = 1_000;
  private lastDishColors: number[] = [];

  constructor(private readonly parent: Container) {}

  setMood(mood: HallMood): void {
    this.mood = mood;
    // The sync that reports the customers may have emptied the counters they ate from.
    if (mood.dishColors.length > 0) this.lastDishColors = mood.dishColors;
    this.syncWaiterCount(mood);
    const seatIds = new Set(mood.layout.seats.map((seat) => seat.id));
    for (const customer of this.customers) {
      if (customer.seat && !seatIds.has(customer.seat.id) && customer.state !== "leaving") this.leave(customer);
    }
  }

  queueVisits({ served, missed }: HallVisits): void {
    this.pendingServed = Math.min(MAX_PENDING_SERVED, this.pendingServed + served);
    this.pendingMissed = Math.min(MAX_PENDING_MISSED, this.pendingMissed + missed);
  }

  tick(deltaMs: number): void {
    const mood = this.mood;
    if (!mood) return;
    this.spawn(mood, deltaMs);
    for (const customer of this.customers) this.updateCustomer(customer, deltaMs);
    for (const waiter of this.waiters) this.updateWaiter(waiter, mood, deltaMs);
    this.removeGone();
  }

  destroy(): void {
    for (const customer of this.customers) this.dispose(customer);
    for (const waiter of this.waiters) waiter.sprite.destroy();
    this.customers = [];
    this.waiters = [];
  }

  private spawn(mood: HallMood, deltaMs: number): void {
    this.untilSpawnMs -= deltaMs;
    if (this.untilSpawnMs > 0) return;
    this.untilSpawnMs = IDLE_CHECK_MS;

    const seat = this.pendingServed > 0 ? this.freeSeat(mood) : null;
    if (seat) {
      this.pendingServed -= 1;
      this.spawnSeated(mood, seat);
      this.untilSpawnMs = SPAWN_GAP_MS * (0.7 + Math.random() * 0.6);
    } else if (this.pendingMissed > 0) {
      this.pendingMissed -= 1;
      this.spawnSad(mood);
      this.untilSpawnMs = SPAWN_GAP_MS;
    }
  }

  private freeSeat(mood: HallMood): Seat | null {
    const taken = new Set(this.customers.map((c) => c.seat?.id));
    const free = mood.layout.seats.filter((seat) => !taken.has(seat.id));
    return free.length === 0 ? null : free[Math.floor(Math.random() * free.length)];
  }

  private newCustomer(mood: HallMood, seat: Seat | null, state: CustomerState): Customer {
    const color = CUSTOMER_COLORS[Math.floor(Math.random() * CUSTOMER_COLORS.length)];
    const sprite = new ActorSprite(color);
    this.parent.addChild(sprite.container);
    const walker = new Walker({ x: mood.door.x - 0.4, y: mood.door.y + 0.5 });
    const colors = this.lastDishColors;
    const dishColor = colors[Math.floor(Math.random() * colors.length)] ?? SCENE_COLORS.terracotta;
    const customer: Customer = { sprite, walker, state, seat, timerMs: 0, dishColor, plate: null };
    this.customers.push(customer);
    return customer;
  }

  private spawnSeated(mood: HallMood, seat: Seat): void {
    const customer = this.newCustomer(mood, seat, "entering");
    customer.walker.walk([mood.door, ...findPath(mood.door, seat.chair, mood.layout.size, mood.layout.blocked)]);
  }

  private spawnSad(mood: HallMood): void {
    const customer = this.newCustomer(mood, null, "sad");
    const target = { x: Math.min(2, mood.layout.size - 1), y: mood.door.y };
    customer.walker.walk([mood.door, ...findPath(mood.door, target, mood.layout.size, mood.layout.blocked)]);
  }

  private updateCustomer(customer: Customer, deltaMs: number): void {
    customer.walker.step(deltaMs);
    const seated = customer.walker.arrived && ["waiting", "eating", "happy"].includes(customer.state);
    customer.sprite.place(customer.walker.pos, seated ? SEATED_LIFT : 0);
    customer.timerMs += deltaMs;

    switch (customer.state) {
      case "entering":
        if (customer.walker.arrived) this.setState(customer, "waiting");
        return;
      case "waiting":
        customer.sprite.setBubble({ kind: "order", color: customer.dishColor });
        if (customer.timerMs > MAX_WAIT_MS) this.serve(customer);
        return;
      case "eating":
        if (customer.timerMs > EATING_MS) this.setState(customer, "happy");
        return;
      case "happy":
        customer.sprite.setBubble({ kind: "happy" });
        if (customer.timerMs > HAPPY_MS) this.leave(customer);
        return;
      case "sad":
        customer.timerMs = customer.walker.arrived ? customer.timerMs : 0;
        if (customer.walker.arrived) customer.sprite.setBubble({ kind: "sad" });
        if (customer.timerMs > SAD_LINGER_MS) this.leave(customer);
        return;
      case "leaving":
        if (customer.walker.arrived) customer.sprite.alpha = Math.max(0, customer.sprite.container.alpha - deltaMs / 400);
        return;
    }
  }

  private setState(customer: Customer, state: CustomerState): void {
    customer.state = state;
    customer.timerMs = 0;
  }

  /** The dish lands on the table: plate drawn on the tabletop, customer starts eating. */
  private serve(customer: Customer): void {
    this.setState(customer, "eating");
    customer.sprite.setBubble(null);
    if (!customer.seat) return;
    const { table, tableHeight } = customer.seat;
    const center = tileCenter(table);
    const plate = new Graphics();
    drawPlate(plate, 0, 0, customer.dishColor);
    plate.position.set(center.x, center.y - tableHeight);
    plate.zIndex = depthOf(table.x, table.y) * 10 + 6;
    plate.eventMode = "none";
    this.parent.addChild(plate);
    customer.plate = plate;
  }

  private leave(customer: Customer): void {
    const mood = this.mood;
    this.setState(customer, "leaving");
    customer.sprite.setBubble(null);
    customer.plate?.destroy();
    customer.plate = null;
    if (!mood) return;
    const home = findPath(customer.walker.cell, mood.door, mood.layout.size, mood.layout.blocked);
    customer.walker.walk([...home, { x: mood.door.x - 1, y: mood.door.y }]);
  }

  private updateWaiter(waiter: Waiter, mood: HallMood, deltaMs: number): void {
    waiter.walker.step(deltaMs);
    waiter.sprite.place(waiter.walker.pos);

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
    const counter = nearest(waiter.walker.cell, mood.layout.waiterHomes);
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
      waiter.sprite.setCarrying(customer.dishColor);
      waiter.walker.walk(findPath(waiter.walker.cell, customer.seat!.serviceCell, mood.layout.size, mood.layout.blocked));
    } else {
      this.serve(customer);
      this.dropTask(waiter);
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

  private syncWaiterCount(mood: HallMood): void {
    while (this.waiters.length < mood.waiterCount) {
      const homeIndex = this.waiters.length;
      const home = mood.layout.waiterHomes[homeIndex % mood.layout.waiterHomes.length];
      const sprite = new ActorSprite(0x3b2414, 0xe9b98f, true);
      this.parent.addChild(sprite.container);
      this.waiters.push({ sprite, walker: new Walker({ x: home.x + 0.5, y: home.y + 0.5 }), task: null, homeIndex });
    }
    while (this.waiters.length > mood.waiterCount) this.waiters.pop()?.sprite.destroy();
  }

  private removeGone(): void {
    const gone = this.customers.filter((c) => c.state === "leaving" && c.sprite.container.alpha <= 0);
    if (gone.length === 0) return;
    for (const customer of gone) this.dispose(customer);
    this.customers = this.customers.filter((c) => !gone.includes(c));
  }

  private dispose(customer: Customer): void {
    customer.plate?.destroy();
    customer.sprite.destroy();
  }
}

function nearest(from: Cell, cells: readonly Cell[]): Cell {
  let best = cells[0];
  for (const cell of cells) {
    const d = Math.abs(cell.x - from.x) + Math.abs(cell.y - from.y);
    if (d < Math.abs(best.x - from.x) + Math.abs(best.y - from.y)) best = cell;
  }
  return best;
}
