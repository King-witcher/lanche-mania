/**
 * Tunable numbers of the dining hall. Formulas: docs/GDD.md §6.
 * Change them together with the GDD (and docs/decisions.md).
 */
import { DAY, MINUTE } from "@/shared/kernel";
import { comfortFactor, decorFactor, popularity, starFactor, tipFactor, type PopularitySources } from "./popularity";

/** Customers one seat attracts per hour in a bare café that serves a single dish. */
export const CUSTOMERS_PER_SEAT_PER_HOUR = 5;

/**
 * Seats one waiter looks after; chairs beyond that bring nobody. The limit is on
 * seats, not on customers, so the popularity always counts.
 */
export const SEATS_PER_WAITER = 7;

/**
 * The street comes to see the new café: until this many have eaten, customers
 * come this many times faster. It fades in steps, so that the hall never seems
 * to empty all at once, nor a level to take several times as long as the one
 * before: the last one ends about level 8, with the third waiter at work.
 */
export const GRAND_OPENING: readonly { untilServed: number; crowd: number }[] = [
  { untilServed: 20, crowd: 2.5 },
  { untilServed: 40, crowd: 2 },
  { untilServed: 100, crowd: 1.6 },
  { untilServed: 250, crowd: 1.4 },
  { untilServed: 500, crowd: 1.25 },
  { untilServed: 900, crowd: 1.1 },
];

/** The simulation advances in whole steps of this size. */
export const SIMULATION_STEP_MS = MINUTE;
/** Time away beyond this is ignored: a long absence does not drain or flood the café. */
export const MAX_SIMULATION_WINDOW_MS = 7 * DAY;

export type HallCapacity = PopularitySources & {
  seats: number;
  waiters: number;
  /** From `crowdAt`: above 1 during the grand opening. */
  crowd: number;
};

/** How many times the usual customers come, given how many have eaten here since the first day. */
export function crowdAt(customersServedTotal: number): number {
  return GRAND_OPENING.find(({ untilServed }) => customersServedTotal < untilServed)?.crowd ?? 1;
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
  /** attendedSeats × CUSTOMERS_PER_SEAT_PER_HOUR: the flow of a bare café that serves a single dish. */
  baseFlow: number;
  /** 1 with 3 stars or less. */
  starFactor: number;
  /** 1 with no decor. */
  decorFactor: number;
  /** 1 with no comfort bought. */
  comfortFactor: number;
  /** The three above together. */
  popularity: number;
  /** Half of the popularity: this many times the customers, and this many times what each one pays. */
  tipFactor: number;
  crowd: number;
  flow: number;
};

export function hallBreakdown(hall: HallCapacity): HallBreakdown {
  const seats = Math.max(0, hall.seats);
  const waiterSeats = seatsForWaiters(hall.waiters);
  const attendedSeats = Math.min(seats, waiterSeats);
  const baseFlow = attendedSeats * CUSTOMERS_PER_SEAT_PER_HOUR;
  const tip = tipFactor(hall);
  return {
    seats,
    waiterSeats,
    attendedSeats,
    baseFlow,
    starFactor: starFactor(hall.reputation),
    decorFactor: decorFactor(hall.decorPoints),
    comfortFactor: comfortFactor(hall.comfortLevel),
    popularity: popularity(hall),
    tipFactor: tip,
    crowd: hall.crowd,
    flow: baseFlow * tip * hall.crowd,
  };
}

/** Customers who come per hour while there is food on the counters: without it nobody does. */
export function customersPerHour(hall: HallCapacity): number {
  return hallBreakdown(hall).flow;
}
