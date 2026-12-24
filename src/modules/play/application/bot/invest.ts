import {
  EXPANSIONS,
  findComfort,
  FURNITURE,
  maxWaitersForLevel,
  RECIPES,
  SURFACES,
  waiterHirePrice,
  type FurnitureKind,
  type Furniture,
  type Price,
} from "@/modules/catalog";
import { decorScore, type RoomPieces } from "@/modules/cafe/client";
import { customersPerHour, roomFactor, SEATS_PER_WAITER, type HallCapacity } from "@/modules/dining/client";
import { hallCapacityOf } from "../hall-capacity";
import type { GameSnapshot } from "../snapshot";
import type { BotAction } from "./bot-action";
import { spareDiamonds } from "./diamonds";
import { floorPlan, MAX_COUNTERS, seatCapacity, type FloorPlan } from "./floor-plan";
import { bestMenu } from "./menu";

/**
 * What to buy next: the purchase that pays for itself first. Each one is worth
 * what it adds to the hour of the best menu: more customers (seats, waiters,
 * decor, comfort) or dishes that pay more (stoves).
 */

type Step = { price: Price; action: BotAction };
/** `steps` are bought in order; `gain` (per hour) only comes after the last. When the room is full, the only step is a bigger room. */
type Investment = { gain: number; steps: Step[] };

/** Below this many customers per hour, fewer counters are enough. */
const FLOW_FOR_COUNTER = [0, 0, 60, 150];
/** Ingredients that must stay affordable after a purchase: this many of the dearest dish on the menu. */
const DISHES_IN_RESERVE = 2;
const CHAIRS_PER_TABLE = 4;

const coins = (amount: number): Price => ({ currency: "coins", amount });
const coinsOf = ({ steps }: Investment) =>
  steps.reduce((sum, { price }) => sum + (price.currency === "coins" ? price.amount : 0), 0);

/** Seats this level can have waiters for: the room keeps their space from the start. */
export function plannedSeats({ progress, dining }: GameSnapshot): number {
  return Math.max(dining.waiters.length, maxWaitersForLevel(progress.level)) * SEATS_PER_WAITER;
}

/** What to buy now, the best first. Usually only the first is used: the others are for when the game refuses it. */
export function investNext(snapshot: GameSnapshot): BotAction[] {
  const { wallet } = snapshot;
  const shop = new Shop(snapshot);
  const hourly = shop.hourlyValue({}, 0);
  const spendable = wallet.coins - shop.reserve;

  const wishes = [...shop.room(), ...shop.counter(), ...shop.seats(), ...shop.decor(), ...shop.comfort(), ...shop.stove()]
    .filter(({ gain, steps: [{ price }] }) => gain > 0 && (price.currency === "coins" || price.amount <= spareDiamonds(snapshot)))
    .sort((a, b) => coinsOf(a) / a.gain - coinsOf(b) / b.gain);
  const [best] = wishes;
  if (!best) return [];

  // Saving for the best one, still buy whatever pays for itself before the coins are there.
  const hoursToBest = Math.max(0, coinsOf(best) - spendable) / Math.max(1, hourly);
  return wishes.flatMap((wish) => {
    const [{ price, action }] = wish.steps;
    const canPay = price.currency === "premium" || price.amount <= spendable;
    return canPay && (wish === best || coinsOf(wish) / wish.gain < hoursToBest) ? [action] : [];
  });
}

/** The café as a list of possible purchases. */
class Shop {
  readonly reserve: number;
  private readonly level: number;
  private readonly hall: HallCapacity;
  private readonly stoves: number;
  private readonly plan: FloorPlan;

  constructor(private readonly snapshot: GameSnapshot) {
    const { cafe, dining, progress, serverNow } = snapshot;
    this.level = progress.level;
    this.hall = { ...hallCapacityOf(cafe, dining, serverNow), movement: 1, crowd: 1 };
    this.stoves = snapshot.kitchen.stoves.length;
    this.plan = floorPlan(cafe.size, plannedSeats(snapshot));
    const { dishes } = this.menu({}, 0);
    this.reserve = DISHES_IN_RESERVE * Math.max(0, ...dishes.map(({ cost }) => cost));
  }

  hourlyValue(change: Partial<HallCapacity>, extraStoves: number): number {
    return this.menu(change, extraStoves).valuePerHour;
  }

  /** A level brought more seats and the stoves and decor no longer fit beside them: nothing else can be bought until they do. */
  *room(): Generator<Investment> {
    if (this.count("stove") + this.count("decor") <= this.plan.stove.length) return;
    const steps = this.expansion();
    if (steps) yield { gain: Infinity, steps };
  }

  /** One more counter lets the next dish in before the last one is over. Nothing in the menu's value shows it, so it goes first. */
  *counter(): Generator<Investment> {
    const owned = this.count("counter");
    if (owned >= MAX_COUNTERS || customersPerHour(this.hall) < FLOW_FOR_COUNTER[owned]) return;
    const steps = this.piece("counter", owned);
    if (steps) yield { gain: Infinity, steps };
  }

  *seats(): Generator<Investment> {
    const { waiters } = this.hall;
    const chairs = this.count("chair");
    const attended = waiters * SEATS_PER_WAITER;
    if (chairs < attended) {
      const steps = this.chairs(chairs + 1);
      if (steps) yield { gain: this.gain({ seats: chairs + 1 }), steps };
    }
    if (waiters < maxWaitersForLevel(this.level)) {
      const seats = attended + SEATS_PER_WAITER;
      const steps = this.chairs(seats);
      if (steps) {
        const hire: Step = { price: coins(waiterHirePrice(waiters)), action: { type: "hire" } };
        yield { gain: this.gain({ seats, waiters: waiters + 1 }), steps: [hire, ...steps] };
      }
    }
  }

  *decor(): Generator<Investment> {
    const { cafe } = this.snapshot;
    for (const piece of this.unlocked("decor")) {
      const steps = this.place(piece, this.count("decor"));
      if (steps) yield { gain: this.gain(this.looksOf({ ...cafe, items: [...cafe.items, { furnitureKey: piece.key }] })), steps };
    }
    for (const surface of SURFACES) {
      if (surface.unlockLevel > this.level) continue;
      const gain = this.gain(this.looksOf({ ...cafe, [`${surface.kind}Key`]: surface.key }));
      const price = cafe.ownedSurfaceKeys.includes(surface.key) ? coins(0) : surface.price;
      yield { gain, steps: [{ price, action: { type: "use_surface", surfaceKey: surface.key } }] };
    }
  }

  *comfort(): Generator<Investment> {
    const next = findComfort(this.hall.comfortLevel + 1);
    if (!next || next.unlockLevel > this.level) return;
    yield { gain: this.gain({ comfortLevel: next.level }), steps: [{ price: next.price, action: { type: "improve_comfort", toLevel: next.level } }] };
  }

  *stove(): Generator<Investment> {
    const steps = this.piece("stove", this.stoves);
    if (steps) yield { gain: this.gain({}, 1), steps };
  }

  private menu(change: Partial<HallCapacity>, extraStoves: number) {
    const recipes = RECIPES.filter(({ unlockLevel }) => unlockLevel <= this.level);
    const hall = { ...this.hall, ...change };
    return bestMenu(recipes, { stoves: this.stoves + extraStoves, flow: customersPerHour(hall), roomFactor: roomFactor(hall) });
  }

  private looksOf(room: RoomPieces): Partial<HallCapacity> {
    return { decorScore: decorScore(room, this.snapshot.serverNow, this.level) };
  }

  private gain(change: Partial<HallCapacity>, extraStoves = 0): number {
    return this.hourlyValue(change, extraStoves) - this.hourlyValue({}, 0);
  }

  private count(kind: FurnitureKind): number {
    return this.snapshot.cafe.items.filter((item) => item.kind === kind).length;
  }

  /** Decor bigger than one tile does not fit the plan. */
  private unlocked(kind: FurnitureKind): Furniture[] {
    return FURNITURE.filter(
      (f) => f.kind === kind && f.unlockLevel <= this.level && f.size.width === 1 && f.size.depth === 1,
    );
  }

  /** The cheapest piece of a kind that only its count matters. */
  private piece(kind: "stove" | "counter" | "table" | "chair", index: number): Step[] | null {
    const [cheapest] = this.unlocked(kind)
      .filter(({ price }) => price.currency === "coins")
      .sort((a, b) => a.price.amount - b.price.amount);
    return cheapest ? this.place(cheapest, index) : null;
  }

  /** Buys a piece for the spot number `index` of its kind, making the café bigger first if there is none. */
  private place(piece: Furniture, index: number): Step[] | null {
    if (piece.kind === "wall_decor") return null;
    const spot = this.hasSpot(piece.kind, index) ? this.plan[piece.kind][index] : undefined;
    if (!spot) return this.expansion();
    return [{ price: piece.price, action: { type: "buy", furnitureKey: piece.key, ...spot } }];
  }

  private hasSpot(kind: keyof FloorPlan, index: number): boolean {
    if (kind !== "stove" && kind !== "decor") return index < this.plan[kind].length;
    // These two share the same tiles, from opposite ends.
    return this.count("stove") + this.count("decor") < this.plan.stove.length;
  }

  /** The chairs missing for `total` of them, each fourth one with its table. */
  private chairs(total: number): Step[] | null {
    if (total > seatCapacity(this.snapshot.cafe.size)) return this.expansion();
    const steps: Step[] = [];
    for (let table = this.count("table"); table < Math.ceil(total / CHAIRS_PER_TABLE); table++) {
      steps.push(...(this.piece("table", table) ?? []));
    }
    for (let chair = this.count("chair"); chair < total; chair++) steps.push(...(this.piece("chair", chair) ?? []));
    return steps;
  }

  private expansion(): Step[] | null {
    const next = EXPANSIONS.find(({ tier }) => tier === this.snapshot.cafe.tier + 1);
    const price = next?.prices.find(({ currency }) => currency === "coins");
    if (!next || !price || next.unlockLevel > this.level || spareDiamonds(this.snapshot) < 0) return null;
    return [{ price, action: { type: "expand" } }];
  }
}
