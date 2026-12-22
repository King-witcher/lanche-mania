/**
 * Tunable numbers of the dining hall. Formulas: docs/GDD.md §6.
 * Change them together with the GDD (and docs/decisions.md).
 */
import { DAY, MINUTE } from "@/shared/kernel";
import { reputationFactor } from "./reputation";

/** Customers one seat attracts per hour at 4 stars (where reputation is neutral) and no decor. */
export const CUSTOMERS_PER_SEAT_PER_HOUR = 5;

/** Customers one waiter can attend per hour; caps the flow regardless of demand. */
export const WAITER_CAPACITY_PER_HOUR = 40;

/** Demand bonus per decor point (1% each)... */
export const DECOR_BONUS_PER_POINT = 0.01;
/** ...capped at +50%, so decor helps but seats and waiters still matter. */
export const MAX_DECOR_BONUS = 0.5;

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

export function decorBonus(decorScore: number): number {
  return Math.min(MAX_DECOR_BONUS, Math.max(0, decorScore * DECOR_BONUS_PER_POINT));
}

/** The demand at 4 stars and no decor. */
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

/** Every factor of `customersPerHour`, so the screen can explain the number. */
export type HallBreakdown = {
  seats: number;
  /** seats × CUSTOMERS_PER_SEAT_PER_HOUR: the demand at 4 stars and no decor. */
  baseDemand: number;
  /** 0.4..1.2; 1 at 4 stars. */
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
