import type { GameSnapshot } from "./snapshot";

/**
 * A tab left open during a release keeps the screens of the version before it
 * until the player reloads the page, and breaks if the server stops sending
 * what they read. These fields went away on 2026-12-25, and the values mean
 * "nothing happened". Delete this file and its uses in the next version.
 */
const OPENING = { isOpen: true, reopenedAtMs: null, closesWhenEmpty: false };
const QUIET_SYNC = { customersMissed: 0, customersForgiven: 0, starsChange: 0, closedBecause: null };

export function forOpenTabs<T extends Pick<GameSnapshot, "cafe" | "dining" | "lastSync">>(snapshot: T): T {
  return {
    ...snapshot,
    cafe: { ...snapshot.cafe, decorScore: snapshot.cafe.decor.points },
    dining: { ...snapshot.dining, opening: OPENING, customersMissedTotal: 0 },
    lastSync: { ...snapshot.lastSync, ...QUIET_SYNC },
  };
}

/** The same, for who is around a café. */
export const PRESENCE_FOR_OPEN_TABS = { isOpen: true };
