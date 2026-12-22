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
import { afterMissed, afterServed, clampReputation, reputationStars, type ReputationState } from "./reputation";
import { customersPerHour, MAX_SIMULATION_WINDOW_MS, SIMULATION_STEP_MS } from "./rules";

export type CounterSupply = {
  counterId: string;
  servings: number;
  pricePerServing: number;
};

export type DiningSimulationInput = {
  fromMs: number;
  toMs: number;
  reputation: number;
  /** See `ReputationState.floor`; carried between calls like the reputation. */
  reputationFloor: number | null;
  arrivalCarry: number;
  seats: number;
  decorScore: number;
  waiters: number;
  /** The same for the whole window: opening and closing sync the hall first. */
  opening: Opening;
  counters: readonly CounterSupply[];
};

export type CounterConsumption = { counterId: string; count: number };

export type DiningSimulationResult = {
  /** Servings eaten per counter; only counters with count > 0. */
  consumption: CounterConsumption[];
  customersServed: number;
  customersMissed: number;
  coinsEarned: number;
  reputation: number;
  reputationFloor: number | null;
  /** How many stars the player sees the rating move, for the "why did it change" toast. */
  starsChange: number;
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

  const counters = input.counters.map((c) => ({ ...c, eaten: 0 }));
  const startReputation = clampReputation(input.reputation);
  let standing: ReputationState = { reputation: startReputation, floor: input.reputationFloor };
  let carry = input.arrivalCarry;
  let customersServed = 0;
  let customersMissed = 0;
  let coinsEarned = 0;

  for (let step = 0; step < steps; step++) {
    const { seats, decorScore, waiters } = input;
    const movement = movementAt(input.opening, startMs + step * SIMULATION_STEP_MS);
    const rate = customersPerHour({ seats, reputation: standing.reputation, decorScore, waiters, movement });
    // Even 1 star keeps the rate above 0 unless it is closed or has no seats or
    // no waiters, which no later step can change: skip the rest of the window.
    if (rate === 0) break;

    const expected = carry + rate / STEPS_PER_HOUR;
    const arrivals = Math.floor(expected + ARRIVAL_EPSILON);
    carry = Math.max(0, expected - arrivals);

    const minute = Math.floor(startMs / SIMULATION_STEP_MS) + step;
    for (let nth = 0; nth < arrivals; nth++) {
      const counter = chooseCounter(counters, { minute, nth });
      if (counter) {
        counter.servings -= 1;
        counter.eaten += 1;
        coinsEarned += counter.pricePerServing;
        customersServed += 1;
        standing = afterServed(standing);
      } else {
        customersMissed += 1;
        standing = afterMissed(standing);
      }
    }
  }

  return {
    consumption: counters
      .filter((c) => c.eaten > 0)
      .map((c) => ({ counterId: c.counterId, count: c.eaten })),
    customersServed,
    customersMissed,
    coinsEarned,
    reputation: standing.reputation,
    reputationFloor: standing.floor,
    starsChange: reputationStars(standing.reputation) - reputationStars(startReputation),
    arrivalCarry: carry,
    simulatedUntilMs: startMs + steps * SIMULATION_STEP_MS,
  };
}
