/**
 * Tunable numbers of the dining hall. Formulas: docs/GDD.md §6.
 * Change them together with the GDD (and docs/decisions.md).
 */
import { findComfort } from "@/modules/catalog";
import { DAY, MINUTE } from "@/shared/kernel";
import { reputationFactor } from "./reputation";

/** Customers one seat attracts per hour at 4 stars (where reputation is neutral) and no decor. */
export const CUSTOMERS_PER_SEAT_PER_HOUR = 5;

/**
 * Seats one waiter looks after; chairs beyond that bring nobody. The limit is on
 * seats, not on customers, so reputation and decor always count.
 */
export const SEATS_PER_WAITER = 7;

/**
 * Decor is worth `gain × ln(1 + points / softness)` more to the café. Each point is
 * worth a little less than the one before, but there is no limit to get close
 * to: with many points, doubling them always adds about 21%. The levels never
 * end, so the better pieces of the next ones have to be felt too.
 */
export const DECOR_CURVE = { gain: 0.31, softness: 20 };

/**
 * The street comes to see the new café: until this many have eaten, customers
 * come this many times faster. It fades in steps, so the hall never seems to
 * empty all at once; the last one goes through level 3, while the player is
 * still putting together the second waiter and the seats that take over.
 */
export const GRAND_OPENING: readonly { untilServed: number; crowd: number }[] = [
  { untilServed: 20, crowd: 3 },
  { untilServed: 40, crowd: 2 },
  { untilServed: 100, crowd: 1.5 },
];

/** The simulation advances in whole steps of this size. */
export const SIMULATION_STEP_MS = MINUTE;
/** Time away beyond this is ignored: a long absence does not drain or flood the café. */
export const MAX_SIMULATION_WINDOW_MS = 7 * DAY;

export type HallCapacity = {
  seats: number;
  reputation: number;
  decorScore: number;
  waiters: number;
  /** How comfortable the house is: a level of `COMFORT_LEVELS`, or 0 for none. */
  comfortLevel: number;
  /** 0..1, from `movementAt`: 0 while closed, under 1 right after reopening. */
  movement: number;
  /** From `crowdAt`: above 1 during the grand opening. */
  crowd: number;
};

export function decorBonus(decorScore: number): number {
  return DECOR_CURVE.gain * Math.log1p(Math.max(0, decorScore) / DECOR_CURVE.softness);
}

/**
 * The bonus split in two equal parts: this many times the customers, each worth
 * this many times the coins and XP of the dish. Together they are the whole
 * bonus; and whoever sells all they cook still gets the second one.
 */
export function decorFactor(decorScore: number): number {
  return Math.sqrt(1 + decorBonus(decorScore));
}

/** Split in two equal parts like the decor, and for the same reason. */
export function comfortFactor(comfortLevel: number): number {
  return Math.sqrt(1 + (findComfort(comfortLevel)?.bonus ?? 0));
}

/** How many times the coins and XP of a dish each customer is worth in this room. */
export function roomFactor({ decorScore, comfortLevel }: Pick<HallCapacity, "decorScore" | "comfortLevel">): number {
  return decorFactor(decorScore) * comfortFactor(comfortLevel);
}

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
  /** attendedSeats × CUSTOMERS_PER_SEAT_PER_HOUR: the flow at 4 stars and no decor. */
  baseFlow: number;
  /** 0.4..1.2; 1 at 4 stars. */
  reputationFactor: number;
  /** 1 with no decor. */
  decorFactor: number;
  /** 1 with no comfort bought. */
  comfortFactor: number;
  /** The two above together. The customers also pay this many times the dish. */
  roomFactor: number;
  movement: number;
  crowd: number;
  flow: number;
};

export function hallBreakdown(hall: HallCapacity): HallBreakdown {
  const seats = Math.max(0, hall.seats);
  const waiterSeats = seatsForWaiters(hall.waiters);
  const attendedSeats = Math.min(seats, waiterSeats);
  const baseFlow = attendedSeats * CUSTOMERS_PER_SEAT_PER_HOUR;
  const reputation = reputationFactor(hall.reputation);
  const room = roomFactor(hall);
  return {
    seats,
    waiterSeats,
    attendedSeats,
    baseFlow,
    reputationFactor: reputation,
    decorFactor: decorFactor(hall.decorScore),
    comfortFactor: comfortFactor(hall.comfortLevel),
    roomFactor: room,
    movement: hall.movement,
    crowd: hall.crowd,
    flow: baseFlow * reputation * room * hall.movement * hall.crowd,
  };
}

/** Customers who come per hour. */
export function customersPerHour(hall: HallCapacity): number {
  return hallBreakdown(hall).flow;
}
