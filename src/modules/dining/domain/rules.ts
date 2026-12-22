/**
 * Tunable numbers of the dining hall. Formulas: docs/GDD.md §6.
 * Change them together with the GDD (and docs/decisions.md).
 */
import { DAY, MINUTE } from "@/shared/kernel";
import { reputationFactor } from "./reputation";

/** Customers one seat attracts per hour at 4 stars (where reputation is neutral) and no decor. */
export const CUSTOMERS_PER_SEAT_PER_HOUR = 5;

/**
 * Seats one waiter looks after; chairs beyond that bring nobody. The limit is on
 * seats, not on customers, so reputation and decor always count.
 */
export const SEATS_PER_WAITER = 7;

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
  /** 0..1, from `movementAt`: 0 while closed, under 1 right after reopening. */
  movement: number;
};

export function decorBonus(decorScore: number): number {
  return Math.min(MAX_DECOR_BONUS, Math.max(0, decorScore * DECOR_BONUS_PER_POINT));
}

/** How many seats this team can look after. */
export function seatsForWaiters(waiters: number): number {
  return Math.max(0, waiters) * SEATS_PER_WAITER;
}

/** Every factor of `customersPerHour`, so the screen can explain the number. */
export type HallBreakdown = {
  seats: number;
  /** Seats the waiters can look after, whether they exist or not. */
  waiterSeats: number;
  /** The seats that bring customers: the smaller of the two above. */
  attendedSeats: number;
  /** attendedSeats × CUSTOMERS_PER_SEAT_PER_HOUR: the flow at 4 stars and no decor. */
  baseFlow: number;
  /** 0.4..1.2; 1 at 4 stars. */
  reputationFactor: number;
  decorBonus: number;
  movement: number;
  flow: number;
};

export function hallBreakdown(hall: HallCapacity): HallBreakdown {
  const seats = Math.max(0, hall.seats);
  const waiterSeats = seatsForWaiters(hall.waiters);
  const attendedSeats = Math.min(seats, waiterSeats);
  const baseFlow = attendedSeats * CUSTOMERS_PER_SEAT_PER_HOUR;
  const reputation = reputationFactor(hall.reputation);
  const decor = decorBonus(hall.decorScore);
  return {
    seats,
    waiterSeats,
    attendedSeats,
    baseFlow,
    reputationFactor: reputation,
    decorBonus: decor,
    movement: hall.movement,
    flow: baseFlow * reputation * (1 + decor) * hall.movement,
  };
}

/** Customers who come per hour. */
export function customersPerHour(hall: HallCapacity): number {
  return hallBreakdown(hall).flow;
}
