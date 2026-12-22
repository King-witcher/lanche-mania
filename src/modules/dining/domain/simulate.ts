/**
 * Deterministic dining-hall simulation (docs/GDD.md §6).
 *
 * Invariant: the same input always yields the same output. No randomness,
 * no clock: the caller passes the time window. Re-running the same window
 * twice is the caller's bug, not something this function guards against.
 */
import { HOUR } from "@/shared/kernel";
import {
  clampReputation,
  customersPerHour,
  MAX_SIMULATION_WINDOW_MS,
  REPUTATION_GAIN_SERVED,
  REPUTATION_LOSS_MISSED,
  SIMULATION_STEP_MS,
} from "./rules";

export type CounterSupply = {
  counterId: string;
  servings: number;
  pricePerServing: number;
  filledAtMs: number;
};

export type DiningSimulationInput = {
  fromMs: number;
  toMs: number;
  reputation: number;
  arrivalCarry: number;
  seats: number;
  decorScore: number;
  waiters: number;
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
  /** reputation − the (clamped) input reputation, for the "why did it change" toast. */
  reputationChange: number;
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
  let reputation = startReputation;
  let carry = input.arrivalCarry;
  let customersServed = 0;
  let customersMissed = 0;
  let coinsEarned = 0;

  for (let step = 0; step < steps; step++) {
    const hall = { seats: input.seats, reputation, decorScore: input.decorScore, waiters: input.waiters };
    const rate = customersPerHour(hall);
    // The reputation floor keeps the rate above 0 unless there are no seats or
    // no waiters, which no later step can change: skip the rest of the window.
    if (rate === 0) break;

    const expected = carry + rate / STEPS_PER_HOUR;
    const arrivals = Math.floor(expected + ARRIVAL_EPSILON);
    carry = Math.max(0, expected - arrivals);

    for (let i = 0; i < arrivals; i++) {
      const counter = pickCounter(counters);
      if (counter) {
        counter.servings -= 1;
        counter.eaten += 1;
        coinsEarned += counter.pricePerServing;
        customersServed += 1;
        reputation = clampReputation(reputation + REPUTATION_GAIN_SERVED);
      } else {
        customersMissed += 1;
        reputation = clampReputation(reputation - REPUTATION_LOSS_MISSED);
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
    reputation,
    reputationChange: reputation - startReputation,
    arrivalCarry: carry,
    simulatedUntilMs: startMs + steps * SIMULATION_STEP_MS,
  };
}

/** Fullest counter first; ties go to the oldest dish, then to the id for a total order. */
function pickCounter<T extends CounterSupply>(counters: T[]): T | undefined {
  let best: T | undefined;
  for (const counter of counters) {
    if (counter.servings <= 0) continue;
    if (!best || isPreferred(counter, best)) best = counter;
  }
  return best;
}

function isPreferred(a: CounterSupply, b: CounterSupply): boolean {
  if (a.servings !== b.servings) return a.servings > b.servings;
  if (a.filledAtMs !== b.filledAtMs) return a.filledAtMs < b.filledAtMs;
  return a.counterId < b.counterId;
}
