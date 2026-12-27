import { DAY, HOUR, MINUTE } from "@/shared/kernel/time";

/**
 * Neighbors (GDD §12). Every limit is a rolling window: what was used in the
 * last hours counts, so there is no timezone and no "midnight rush".
 * Balancing rationale: docs/decisions/vizinhos.md (2026-12-24).
 */

/** Appetite and helps: short, so there is something to do each time the player waits for the stoves. */
export const NEIGHBOR_WINDOW_MS = 4 * HOUR;

/** Ratings: longer, because each one moves the host's rating. */
export const RATING_WINDOW_MS = DAY;

/**
 * Appetite: servings a player may eat at neighbors' cafés per window, across
 * all neighbors. It bounds the XP of both sides.
 */
export function neighborAppetite(level: number): number {
  return 5 + Math.floor(level / 4);
}

/**
 * A visitor may take at most half of a counter per order, so a visit never
 * empties the host's counter and takes a dish off their menu (GDD §6).
 */
export function neighborOrderLimit(servingsOnCounter: number): number {
  return Math.floor(servingsOnCounter / 2);
}

/**
 * XP at neighbors' cafés is counted in steps that grow with the level of whoever
 * earns it, like the XP of the dishes: a fixed amount is soon worth nothing.
 */
const xpSteps = (level: number, steps: number): number => 5 * level * steps;

/** Whoever goes there, waits for a table and pays gets twice what the host gets for being at home. */
export const visitorServingXp = (level: number): number => xpSteps(level, 2);
export const hostServingXp = (level: number): number => xpSteps(level, 1);
export const ratingXp = (level: number): number => xpSteps(level, 3);

export type HelpReward = { coins: number; xp: number };

/** What the visitor earns for each kind of help. New coins, unlike those of an order. */
export function stoveHelpReward(level: number): HelpReward {
  return { coins: 100 + 20 * level, xp: xpSteps(level, 2) };
}
export function messHelpReward(level: number): HelpReward {
  return { coins: 50 + 10 * level, xp: xpSteps(level, 1) };
}

/** Helps (clean a spoiled stove or a mess) per neighbor per window. */
export const HELPS_PER_NEIGHBOR = 12;

/** Five-star ratings per neighbor per window. */
export const RATINGS_PER_NEIGHBOR = 1;

/** One rating lifts the host's own (GDD §6) as much as this many minutes serving the best menu there is. */
export const NEIGHBOR_RATING_MINUTES = 60;
/** So does each mess cleaned: a tidy room is what the host gets out of it. */
export const CLEAN_MESS_MINUTES = 6;

/** Another mess shows up in a café this often, whoever is there. */
export const MESS_EVERY_MS = 10 * MINUTE;
/** The most there is at once: the oldest goes away by itself, so nobody comes back to a dump. */
export const MAX_MESSES = 8;
/** How many of those are dishes left on a table; the others are on the floor. */
export const TABLE_MESSES = 3;

/**
 * Writing letters and speaking at neighbors' cafés are earned: over an hour of play, so an
 * account made only to bother somebody does not pay off. Reading and listening have no level.
 */
export const NEIGHBOR_TALK_LEVEL = 5;

/**
 * Presents (GDD §12): now and then, so that getting one stays special. They are worth nothing
 * to whoever gives them, and only look good for whoever gets them.
 */
export const GIFT_EVERY_MS = 3 * DAY;
export const GIFT_SAME_NEIGHBOR_MS = 7 * DAY;

/** Neighbors' cafés in the city around the player's own; also how many favorites one may have. */
export const CITY_LOTS = 8;
