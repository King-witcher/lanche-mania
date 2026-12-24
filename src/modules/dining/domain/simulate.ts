/**
 * Deterministic dining-hall simulation (docs/GDD.md §6).
 *
 * Invariant: the same input always yields the same output. No randomness,
 * no clock: the caller passes the time window. Re-running the same window
 * twice is the caller's bug, not something this function guards against.
 */
import { HOUR } from "@/shared/kernel";
import { chooseCounter } from "./choose-counter";
import { movementAt, type Opening } from "./opening";
import { afterMissed, afterServed, clampReputation, hasFiveStars, isAtFloor, reputationStars, type ReputationState } from "./reputation";
import { crowdAt, customersPerHour, MAX_SIMULATION_WINDOW_MS, SIMULATION_STEP_MS } from "./rules";
import { afterClosing, afterOpenMinute } from "./star-visit";

export type CounterSupply = {
  counterId: string;
  servings: number;
};

export type DiningSimulationInput = {
  fromMs: number;
  toMs: number;
  reputation: number;
  /** See `ReputationState.floor`; carried between calls like the reputation. */
  reputationFloor: number | null;
  /** See `StarVisit`; carried between calls like the reputation. */
  streakMinutes: number;
  arrivalCarry: number;
  /** Everyone who has eaten here before this window: the first ones come faster. */
  customersServedTotal: number;
  /** A beginner's café: whoever finds no food leaves without a review. */
  forgivesNoFood: boolean;
  seats: number;
  decorScore: number;
  waiters: number;
  /** See `HallCapacity`. */
  comfortLevel: number;
  /** As the window starts: the player's changes sync the hall first. It may only close midway, never open. */
  opening: Opening;
  counters: readonly CounterSupply[];
};

export type CounterConsumption = {
  counterId: string;
  count: number;
};

/** Why the café closed by itself: the player asked it to when the food ran out, or the reputation lost all it may. */
export type ClosingReason = "scheduled" | "reputation_limit";

export type DiningSimulationResult = {
  /** Servings eaten per counter; only counters with count > 0. */
  consumption: CounterConsumption[];
  customersServed: number;
  /** Those of them who left the rating at 5 stars. */
  servedAtFiveStars: number;
  customersMissed: number;
  /** Found no food and left without a review (`forgivesNoFood`); not among the missed ones. */
  customersForgiven: number;
  reputation: number;
  reputationFloor: number | null;
  /** How many stars the player sees the rating move, for the "why did it change" toast. */
  starsChange: number;
  streakMinutes: number;
  arrivalCarry: number;
  /** Only whole steps are simulated; the remainder is left for the next call. */
  simulatedUntilMs: number;
  /** It closed by itself midway, and from then on nobody came; null when it did not. */
  closedBecause: ClosingReason | null;
};

const STEPS_PER_HOUR = HOUR / SIMULATION_STEP_MS;
// Float sums like 0.1 + 0.1 + ... can land on 0.9999999999; don't lose that customer.
const ARRIVAL_EPSILON = 1e-9;

export function simulateDining(input: DiningSimulationInput): DiningSimulationResult {
  const startMs = Math.max(input.fromMs, input.toMs - MAX_SIMULATION_WINDOW_MS);
  const steps = Math.max(0, Math.floor((input.toMs - startMs) / SIMULATION_STEP_MS));

  const counters = input.counters.map((c) => ({ ...c, eaten: 0 }));
  const startReputation = clampReputation(input.reputation);
  let standing: ReputationState = { reputation: startReputation, floor: input.reputationFloor };
  let { streakMinutes } = input;
  let carry = input.arrivalCarry;
  let customersServed = 0;
  let servedAtFiveStars = 0;
  let customersMissed = 0;
  let customersForgiven = 0;
  const closesAsScheduled = (): ClosingReason | null =>
    input.opening.closesWhenEmpty && counters.every((c) => c.servings <= 0) ? "scheduled" : null;
  // The food may also have left without a customer: thrown away, or eaten by a neighbor.
  let closedBecause = closesAsScheduled();

  for (let step = 0; step < steps && !closedBecause; step++) {
    const { seats, decorScore, comfortLevel, waiters } = input;
    const movement = movementAt(input.opening, startMs + step * SIMULATION_STEP_MS);
    const crowd = crowdAt(input.customersServedTotal + customersServed);
    const rate = customersPerHour({ seats, reputation: standing.reputation, decorScore, comfortLevel, waiters, movement, crowd });
    // Even 1 star keeps the rate above 0 unless it is closed or has no seats or
    // no waiters, which no later step can change: skip the rest of the window.
    if (rate === 0) break;

    const expected = carry + rate / STEPS_PER_HOUR;
    // The very first customer waits at the door for the food, and comes in as soon as there is any.
    if (input.forgivesNoFood && input.customersServedTotal + customersServed === 0 && counters.every((c) => c.servings <= 0)) {
      carry = Math.min(1 - ARRIVAL_EPSILON, expected);
      continue;
    }
    const arrivals = Math.floor(expected + ARRIVAL_EPSILON);
    carry = Math.max(0, expected - arrivals);

    const minute = Math.floor(startMs / SIMULATION_STEP_MS) + step;
    for (let nth = 0; nth < arrivals && !closedBecause; nth++) {
      const counter = chooseCounter(counters, { minute, nth });
      if (counter) {
        counter.servings -= 1;
        counter.eaten += 1;
        customersServed += 1;
        standing = afterServed(standing);
        if (hasFiveStars(standing.reputation)) servedAtFiveStars += 1;
        // Before the next customer, who would find nothing to eat.
        closedBecause = closesAsScheduled();
      } else if (input.forgivesNoFood) {
        customersForgiven += 1;
      } else {
        customersMissed += 1;
        standing = afterMissed(standing);
        if (isAtFloor(standing)) closedBecause = "reputation_limit";
      }
    }
    streakMinutes = afterOpenMinute(streakMinutes, standing.reputation);
  }

  return {
    consumption: counters
      .filter((c) => c.eaten > 0)
      .map((c) => ({ counterId: c.counterId, count: c.eaten })),
    customersServed,
    servedAtFiveStars,
    customersMissed,
    customersForgiven,
    reputation: standing.reputation,
    reputationFloor: standing.floor,
    starsChange: reputationStars(standing.reputation) - reputationStars(startReputation),
    streakMinutes: closedBecause ? afterClosing(streakMinutes) : streakMinutes,
    arrivalCarry: carry,
    simulatedUntilMs: startMs + steps * SIMULATION_STEP_MS,
    closedBecause,
  };
}
