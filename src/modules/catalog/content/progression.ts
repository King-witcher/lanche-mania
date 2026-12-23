import type { Expansion, LevelReward, Recipe } from "../types";

/** Up to here levels come fast, while the missions teach the basics. */
const LAST_QUICK_LEVEL = 4;

/**
 * Total XP needed to *reach* `level` (level 1 = 0 XP). The cubic part follows
 * the hall, which serves ten times more customers late in the game: without
 * it, whole levels of recipes went by in one visit. There is no last level: it goes on forever.
 */
export function xpToReachLevel(level: number): number {
  if (level <= 1) return 0;
  return 8 * (level * level - 1) + 8 * Math.max(0, level - LAST_QUICK_LEVEL) ** 3;
}

/** Every this many unlock levels, a dish is worth 1 more XP per serving. */
const LEVELS_PER_EXTRA_XP = 10;

/**
 * XP comes from selling, not cooking: each customer who eats grants what the
 * dish is worth (GDD §7): 1 up to level 10, 2 up to 20, 3 up to 30 and so on. The hall
 * stops growing at level 21 (the last waiter), so without better dishes the
 * late levels would only get longer.
 */
export function xpPerServing({ unlockLevel }: Pick<Recipe, "unlockLevel">): number {
  return Math.ceil(unlockLevel / LEVELS_PER_EXTRA_XP);
}

/** Every this many levels, a landmark: more Diamonds, the price of a small XP boost. */
const LANDMARK_EVERY = 5;

/** The square takes over at level 10. Without it the coins would be pocket money later: by then a level earns a hundred times more. */
export function levelRewardFor(level: number): LevelReward {
  return { coins: Math.max(50 * level, 5 * level ** 2), premium: level % LANDMARK_EVERY === 0 ? 3 : 1 };
}

export const EXPANSIONS: readonly Expansion[] = [
  { tier: 0, size: 10, unlockLevel: 1, price: { currency: "coins", amount: 0 } },
  { tier: 1, size: 12, unlockLevel: 6, price: { currency: "coins", amount: 1_000 } },
  { tier: 2, size: 14, unlockLevel: 9, price: { currency: "coins", amount: 4_000 } },
  { tier: 3, size: 16, unlockLevel: 12, price: { currency: "coins", amount: 12_000 } },
  { tier: 4, size: 18, unlockLevel: 15, price: { currency: "coins", amount: 30_000 } },
  { tier: 5, size: 20, unlockLevel: 20, price: { currency: "coins", amount: 80_000 } },
];

/** The size the café may reach: its lot in the city is reserved from the start. */
export const MAX_CAFE_SIZE = Math.max(...EXPANSIONS.map((e) => e.size));

const MAX_WAITERS = 8;
const LEVELS_PER_WAITER = 3;

/** Waiters: start with 1; one more slot every 3 levels, up to 8 (level 21). */
export function maxWaitersForLevel(level: number): number {
  return Math.min(MAX_WAITERS, 1 + Math.floor(level / LEVELS_PER_WAITER));
}

/** First level that allows `waiters`; null when no level does. */
export function levelForWaiters(waiters: number): number | null {
  if (waiters > MAX_WAITERS) return null;
  return Math.max(1, (waiters - 1) * LEVELS_PER_WAITER);
}

/** Price of hiring the next waiter, given how many are already hired. */
export function waiterHirePrice(currentWaiters: number): number {
  return 200 * currentWaiters ** 2;
}
