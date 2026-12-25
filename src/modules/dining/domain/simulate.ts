/**
 * Deterministic dining-hall simulation (docs/GDD.md §6).
 *
 * Invariant: the same input always yields the same output. No randomness,
 * no clock: the caller passes the time window. Re-running the same window
 * twice is the caller's bug, not something this function guards against.
 */
import { HOUR } from "@/shared/kernel";
import { chooseCounter } from "./choose-counter";
import { tipFactor } from "./popularity";
import { afterServingMinute, clampReputation, hasHighRating } from "./reputation";
import { crowdAt, customersPerHour, MAX_SIMULATION_WINDOW_MS, SIMULATION_STEP_MS } from "./rules";
import { afterRatedMinute } from "./star-visit";

export type CounterSupply = {
  counterId: string;
  /** The rating counts how many different ones there are. */
  recipeKey: string;
  servings: number;
};

export type DiningSimulationInput = {
  fromMs: number;
  toMs: number;
  reputation: number;
  /** See `StarVisit`; carried between calls like the reputation. */
  streakMinutes: number;
  arrivalCarry: number;
  /** Everyone who has eaten here before this window: the first ones come faster. */
  customersServedTotal: number;
  seats: number;
  /** See `PopularitySources`. */
  decorPoints: number;
  comfortLevel: number;
  waiters: number;
  counters: readonly CounterSupply[];
};

/** Servings eaten from a counter while the tip was the same. */
export type CounterConsumption = {
  counterId: string;
  count: number;
  /** How many times the coins and the XP of the dish each of these customers left. */
  tipFactor: number;
};

export type DiningSimulationResult = {
  /** In the order it happened: a counter comes again each time the tip changes. */
  consumption: CounterConsumption[];
  customersServed: number;
  /** Those of them who ate while the rating was high. */
  servedWithHighRating: number;
  /** The same customers by how many different dishes they found to choose from. */
  servedByChoice: { dishes: number; served: number }[];
  reputation: number;
  streakMinutes: number;
  arrivalCarry: number;
  /** Only whole steps are simulated; the remainder is left for the next call. */
  simulatedUntilMs: number;
};

const STEPS_PER_HOUR = HOUR / SIMULATION_STEP_MS;
// Float sums like 0.1 + 0.1 + ... can land on 0.9999999999; don't lose that customer.
const ARRIVAL_EPSILON = 1e-9;

export function simulateDining(input: DiningSimulationInput): DiningSimulationResult {
  const startMs = Math.max(input.fromMs, input.toMs - MAX_SIMULATION_WINDOW_MS);
  const steps = Math.max(0, Math.floor((input.toMs - startMs) / SIMULATION_STEP_MS));
  const { seats, decorPoints, comfortLevel, waiters } = input;

  const counters = input.counters.map((c) => ({ ...c }));
  const consumption = new ConsumptionLog();
  let reputation = clampReputation(input.reputation);
  let { streakMinutes, arrivalCarry } = input;
  let customersServed = 0;
  let servedWithHighRating = 0;
  const servedByChoice = new Map<number, number>();

  for (let step = 0; step < steps; step++) {
    const crowd = crowdAt(input.customersServedTotal + customersServed);
    const hall = { seats, waiters, reputation, decorPoints, comfortLevel, crowd };
    const rate = customersPerHour(hall);
    // No seats, no waiters or no food: nobody comes, and no later step can change that.
    if (rate === 0) break;
    const dishes = new Set(counters.filter(({ servings }) => servings > 0).map(({ recipeKey }) => recipeKey)).size;
    if (dishes === 0) {
      // The very first customer waits at the door for the food, and comes in as soon as there is any.
      if (input.customersServedTotal + customersServed === 0) arrivalCarry = 1 - ARRIVAL_EPSILON;
      break;
    }

    const expected = arrivalCarry + rate / STEPS_PER_HOUR;
    const arrivals = Math.floor(expected + ARRIVAL_EPSILON);
    arrivalCarry = Math.max(0, expected - arrivals);

    const tip = tipFactor(hall);
    const minute = Math.floor(startMs / SIMULATION_STEP_MS) + step;
    let served = 0;
    for (let nth = 0; nth < arrivals; nth++) {
      const counter = chooseCounter(counters, { minute, nth });
      // The last serving left in the middle of the minute: whoever was still coming finds out before getting here.
      if (!counter) break;
      counter.servings -= 1;
      consumption.add(counter.counterId, tip);
      served += 1;
    }
    customersServed += served;
    if (served > 0) servedByChoice.set(dishes, (servedByChoice.get(dishes) ?? 0) + served);
    reputation = afterServingMinute(reputation, dishes);
    if (hasHighRating(reputation)) servedWithHighRating += served;
    streakMinutes = afterRatedMinute(streakMinutes, reputation);
  }

  return {
    consumption: consumption.entries,
    customersServed,
    servedWithHighRating,
    servedByChoice: [...servedByChoice].map(([dishes, served]) => ({ dishes, served })),
    reputation,
    streakMinutes,
    arrivalCarry,
    simulatedUntilMs: startMs + steps * SIMULATION_STEP_MS,
  };
}

/** Adds to the last entry of each counter, or starts another one when the tip changed. */
class ConsumptionLog {
  readonly entries: CounterConsumption[] = [];
  private readonly last = new Map<string, CounterConsumption>();

  add(counterId: string, tip: number): void {
    const current = this.last.get(counterId);
    if (current?.tipFactor === tip) {
      current.count += 1;
      return;
    }
    const entry = { counterId, count: 1, tipFactor: tip };
    this.last.set(counterId, entry);
    this.entries.push(entry);
  }
}
