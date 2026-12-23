import type { Release } from "@/modules/catalog";

/** Who never got past it has just arrived: to them the whole game is new. */
const NEWCOMER_LEVEL = 1;

export const isNewcomer = (seen: number | null, level: number) => seen === null && level <= NEWCOMER_LEVEL;

/**
 * The releases this browser has not shown yet, newest first. `seen` is the last
 * version it showed; in a browser that never showed any, only the latest one
 * comes up, not the whole history.
 */
export function unseenReleases(releases: readonly Release[], seen: number | null, level: number): readonly Release[] {
  if (isNewcomer(seen, level)) return [];
  return seen === null ? releases.slice(0, 1) : releases.filter(({ version }) => version > seen);
}
