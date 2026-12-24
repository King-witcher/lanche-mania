import { DAY } from "@/shared/kernel/time";

/**
 * Neighbors (GDD §12). Every limit is a rolling window: what was used in the
 * last 24 h counts, so there is no timezone and no "midnight rush".
 * Balancing rationale: docs/decisions.md (2026-12-21, vizinhos).
 */
export const NEIGHBOR_WINDOW_MS = DAY;

/**
 * Appetite: servings a player may eat at neighbors' cafés per window, across
 * all neighbors. Each serving gives both sides XP_PER_NEIGHBOR_SERVING, so the
 * cap bounds both.
 */
export function neighborAppetite(level: number): number {
  return 5 + level;
}

/**
 * A visitor may take at most half of a counter per order, so a visit never
 * empties the host's counter and leaves the host's customers hungry
 * (bad reviews, GDD §6).
 */
export function neighborOrderLimit(servingsOnCounter: number): number {
  return Math.floor(servingsOnCounter / 2);
}

/** XP the visitor and the host each earn per serving eaten at a neighbor's café, whatever the dish. */
export const XP_PER_NEIGHBOR_SERVING = 10;

/** Helps (clean a spoiled stove) per neighbor per window. */
export const HELPS_PER_NEIGHBOR = 3;

/** Five-star ratings per neighbor per window. */
export const RATINGS_PER_NEIGHBOR = 1;

/** One rating lifts the host's reputation as much as this many customers who ate well. */
export const NEIGHBOR_RATING_WORTH = 50;

/** Neighbors' cafés in the city around the player's own; also how many favorites one may have. */
export const CITY_LOTS = 8;

/** What the helper earns for one help. New coins, so kept small. */
export function neighborHelpReward(level: number): { coins: number; xp: number } {
  return { coins: 100 + 20 * level, xp: 20 };
}
