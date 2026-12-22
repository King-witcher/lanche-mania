/**
 * Tunable numbers of the dining hall. Formulas: docs/GDD.md §6.
 * Change them together with the GDD (and docs/decisions.md).
 */
import { DAY, MINUTE } from "@/shared/kernel";

/** Customers one seat attracts per hour at 100% reputation and no decor. */
export const CUSTOMERS_PER_SEAT_PER_HOUR = 6;

/** Share of the demand that remains even at 0 reputation, so a bad day is recoverable. */
export const REPUTATION_FLOOR_FACTOR = 0.3;

/** Customers one waiter can attend per hour; caps the flow regardless of demand. */
export const WAITER_CAPACITY_PER_HOUR = 40;

/** Demand bonus per decor point (1% each)... */
export const DECOR_BONUS_PER_POINT = 0.01;
/** ...capped at +50%, so decor helps but seats and waiters still matter. */
export const MAX_DECOR_BONUS = 0.5;

export const REPUTATION_GAIN_SERVED = 0.2;
export const REPUTATION_LOSS_MISSED = 0.5;
export const MIN_REPUTATION = 0;
export const MAX_REPUTATION = 100;

/** The simulation advances in whole steps of this size. */
export const SIMULATION_STEP_MS = MINUTE;
/** Time away beyond this is ignored: a long absence does not drain or flood the café. */
export const MAX_SIMULATION_WINDOW_MS = 7 * DAY;

export type HallCapacity = {
  seats: number;
  reputation: number;
  decorScore: number;
  waiters: number;
};

export function clampReputation(reputation: number): number {
  return Math.min(MAX_REPUTATION, Math.max(MIN_REPUTATION, reputation));
}

export function decorBonus(decorScore: number): number {
  return Math.min(MAX_DECOR_BONUS, Math.max(0, decorScore * DECOR_BONUS_PER_POINT));
}

export function customerDemandPerHour({ seats, reputation, decorScore }: HallCapacity): number {
  const reputationFactor =
    REPUTATION_FLOOR_FACTOR + (1 - REPUTATION_FLOOR_FACTOR) * (clampReputation(reputation) / MAX_REPUTATION);
  return Math.max(0, seats) * CUSTOMERS_PER_SEAT_PER_HOUR * reputationFactor * (1 + decorBonus(decorScore));
}

export function waiterCapacityPerHour(waiters: number): number {
  return Math.max(0, waiters) * WAITER_CAPACITY_PER_HOUR;
}

/** Actual customer flow: the demand, limited by what the waiters can attend. */
export function customersPerHour(hall: HallCapacity): number {
  return Math.min(customerDemandPerHour(hall), waiterCapacityPerHour(hall.waiters));
}
