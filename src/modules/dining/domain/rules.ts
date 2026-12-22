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
/** Same as the gain: a night with an empty counter must not wipe a day of service (docs/decisions.md). */
export const REPUTATION_LOSS_MISSED = 0.2;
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

/** The demand at 100% reputation and no decor. */
export function baseDemandPerHour(seats: number): number {
  return Math.max(0, seats) * CUSTOMERS_PER_SEAT_PER_HOUR;
}

export function customerDemandPerHour({ seats, reputation, decorScore }: HallCapacity): number {
  return baseDemandPerHour(seats) * reputationFactor(reputation) * (1 + decorBonus(decorScore));
}

export function waiterCapacityPerHour(waiters: number): number {
  return Math.max(0, waiters) * WAITER_CAPACITY_PER_HOUR;
}

/** Actual customer flow: the demand, limited by what the waiters can attend. */
export function customersPerHour(hall: HallCapacity): number {
  return Math.min(customerDemandPerHour(hall), waiterCapacityPerHour(hall.waiters));
}

/** 0.3..1: the share of the full demand that the reputation lets in. */
export function reputationFactor(reputation: number): number {
  return REPUTATION_FLOOR_FACTOR + (1 - REPUTATION_FLOOR_FACTOR) * (clampReputation(reputation) / MAX_REPUTATION);
}

/** Every factor of `customersPerHour`, so the screen can explain the number. */
export type HallBreakdown = {
  seats: number;
  /** seats × CUSTOMERS_PER_SEAT_PER_HOUR: the demand at 100% reputation and no decor. */
  baseDemand: number;
  reputationFactor: number;
  decorBonus: number;
  demand: number;
  waiterCapacity: number;
  flow: number;
  /** What caps the flow: the waiters, or the demand (seats, reputation, decor). */
  limitedBy: "waiters" | "demand";
};

export function hallBreakdown(hall: HallCapacity): HallBreakdown {
  const demand = customerDemandPerHour(hall);
  const waiterCapacity = waiterCapacityPerHour(hall.waiters);
  return {
    seats: Math.max(0, hall.seats),
    baseDemand: baseDemandPerHour(hall.seats),
    reputationFactor: reputationFactor(hall.reputation),
    decorBonus: decorBonus(hall.decorScore),
    demand,
    waiterCapacity,
    flow: Math.min(demand, waiterCapacity),
    limitedBy: waiterCapacity < demand ? "waiters" : "demand",
  };
}
