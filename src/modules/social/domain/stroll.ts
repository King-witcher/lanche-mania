/**
 * A visitor's walk through a host's café: tiles one step apart, at a steady
 * speed. Where they are at any instant follows from it, so the server never
 * needs to hear about each step. `startedAt` is in ms epoch.
 */
export type Tile = { x: number; y: number };
export type Stroll = { path: readonly Tile[]; startedAt: number };

export const TILES_PER_SECOND = 3;

/** Without news for this long, the visitor is gone (tab closed, computer asleep). */
const PRESENT_FOR_MS = 12_000;
export const presentSince = (now: Date): Date => new Date(now.getTime() - PRESENT_FOR_MS);
export const isPresent = (seenAt: Date, now: Date): boolean => seenAt > presentSince(now);

/** How old the last news may get before it is worth writing again. */
const RENEW_AFTER_MS = 4_000;
/** Longer than an awake screen takes to renew, and short enough not to look gone. */
const AWAY_AFTER_MS = 6_000;

type LastNews = { seenAt: number; isAway: boolean };

/**
 * News come every second; few are worth writing. Waking up is, right away. Away only
 * counts when no other screen of the same player is awake: one left open on the
 * computer must not put to sleep who plays on the phone. `hasJustLeft`: they went to another tab, a sign as sure as waking up.
 */
export function isWorthRenewing(last: LastNews, isAway: boolean, nowMs: number, hasJustLeft = false): boolean {
  if (hasJustLeft || (last.isAway && !isAway)) return true;
  return nowMs - last.seenAt >= (isAway && !last.isAway ? AWAY_AFTER_MS : RENEW_AFTER_MS);
}

/** For this long after an order, everybody there hears of it: enough for each screen to see the dish served. */
const MEAL_NEWS_MS = 30_000;
export const mealsSince = (now: Date): Date => new Date(now.getTime() - MEAL_NEWS_MS);

export const destinationOf = ({ path }: Pick<Stroll, "path">): Tile => path[path.length - 1];

export const arrivesAt = ({ path, startedAt }: Stroll): number => startedAt + ((path.length - 1) / TILES_PER_SECOND) * 1000;

/** The tile they are on, or closest to. */
export function tileAt({ path, startedAt }: Stroll, nowMs: number): Tile {
  const steps = Math.round((Math.max(0, nowMs - startedAt) * TILES_PER_SECOND) / 1000);
  return path[Math.min(steps, path.length - 1)];
}
