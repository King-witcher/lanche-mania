import { STAR_VISIT } from "@/modules/catalog";
import { hasHighRating } from "./reputation";

/** The visit a café earns by keeping a high rating (docs/GDD.md §6). */
export type StarVisit = {
  /** How long it has been so, up to `STAR_VISIT.streakMinutes`: there the visit is earned, and only the visit takes it back to 0. */
  streakMinutes: number;
  lastAtMs: number | null;
};

export const NO_STAR_VISIT: StarVisit = { streakMinutes: 0, lastAtMs: null };

const isEarned = (streakMinutes: number) => streakMinutes >= STAR_VISIT.streakMinutes;

/** After one more minute serving, with the reputation it ended with. Out of food it only waits. */
export function afterRatedMinute(streakMinutes: number, reputation: number): number {
  if (isEarned(streakMinutes)) return streakMinutes;
  return hasHighRating(reputation) ? streakMinutes + 1 : 0;
}

/** From when the visitor may come; null while the visit is not earned. */
export function visitDueAtMs({ streakMinutes, lastAtMs }: StarVisit): number | null {
  if (!isEarned(streakMinutes)) return null;
  return lastAtMs === null ? 0 : lastAtMs + STAR_VISIT.everyMs;
}
