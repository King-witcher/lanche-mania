import type { Expansion, LevelReward } from "../types";

/** Up to here levels come fast, while the missions teach the basics. */
const LAST_QUICK_LEVEL = 4;

/**
 * Total XP needed to *reach* `level` (level 1 = 0 XP). The cubic part follows
 * the hall, which serves ten times more customers late in the game: without
 * it, whole levels of recipes went by in one visit. There is no last level: it goes on forever.
 */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  return 80 * (level * level - 1) + 100 * Math.max(0, level - LAST_QUICK_LEVEL) ** 3;
}

/** Up to this level a player is still learning, and an empty counter does not cost any reputation (GDD §6). */
export const FORGIVING_LEVELS = 2;

/** Every this many levels, a landmark: more Diamonds, the price of a small XP boost. */
const LANDMARK_EVERY = 5;

/** The square takes over at level 10. Without it the coins would be pocket money later: by then a level earns a hundred times more. */
export function levelRewardFor(level: number): LevelReward {
  return { coins: Math.max(500 * level, 50 * level ** 2), premium: level % LANDMARK_EVERY === 0 ? 3 : 1 };
}

/** Each size comes before the waiters who fill it (`WAITER_LEVELS`), so there is always floor to spare. */
export const EXPANSIONS: readonly Expansion[] = [
  { tier: 0, size: 10, unlockLevel: 1, prices: [{ currency: "coins", amount: 0 }] },
  { tier: 1, size: 12, unlockLevel: 6, prices: [{ currency: "coins", amount: 10_000 }] },
  { tier: 2, size: 14, unlockLevel: 10, prices: [{ currency: "coins", amount: 50_000 }] },
  { tier: 3, size: 16, unlockLevel: 15, prices: [{ currency: "coins", amount: 250_000 }] },
  { tier: 4, size: 18, unlockLevel: 22, prices: [{ currency: "coins", amount: 900_000 }] },
  {
    tier: 5,
    size: 20,
    unlockLevel: 32,
    // The coins take some four more levels to save: time enough for the Diamonds too (docs/decisions/economia.md, 2026-12-24).
    prices: [
      { currency: "coins", amount: 4_000_000 },
      { currency: "premium", amount: 30 },
    ],
  },
];

/** The size the café may reach: its lot in the city is reserved from the start. */
export const MAX_CAFE_SIZE = Math.max(...EXPANSIONS.map((e) => e.size));

/** Level that allows each waiter, from the first one, who comes with the café. */
const WAITER_LEVELS: readonly number[] = [1, 3, 7, 12, 17, 25, 30, 39];

export function maxWaitersForLevel(level: number): number {
  return WAITER_LEVELS.filter((unlockLevel) => unlockLevel <= level).length;
}

/** First level that allows `waiters`; null when no level does. */
export function levelForWaiters(waiters: number): number | null {
  return WAITER_LEVELS[waiters - 1] ?? null;
}

/** Price of hiring the next waiter, given how many are already hired. */
export function waiterHirePrice(currentWaiters: number): number {
  return 2_000 * currentWaiters ** 2;
}
