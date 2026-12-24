import type { LevelReward } from "../types";

/** One stamp a day; the last one of each card pays more (GDD §7). */
export const STAMPS_PER_CARD = 7;

/**
 * Each finished card makes the next one pay more, up to this one. From here on
 * they all pay the same: growing forever would double the coins of whoever
 * plays once a day (docs/decisions.md, 2026-12-22, cartão fidelidade).
 */
export const BEST_LOYALTY_CARD = 5;

const LAST_STAMP_COINS = 4;

/** What stamp `stamp` (1..STAMPS_PER_CARD) of card `card` (1, 2, 3...) pays. No XP: it sets the pace of the levels. */
export function loyaltyReward({ card, stamp, level }: { card: number; stamp: number; level: number }): LevelReward {
  const tier = Math.min(card, BEST_LOYALTY_CARD);
  const coins = (200 + 50 * tier) * level;
  return stamp === STAMPS_PER_CARD ? { coins: LAST_STAMP_COINS * coins, premium: 2 + tier } : { coins, premium: 1 };
}
