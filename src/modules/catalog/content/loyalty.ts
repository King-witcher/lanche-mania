import type { LevelReward } from "../types";

/** One place of the scratch card a day; each pays more than the one before (GDD §7). */
export const STAMPS_PER_CARD = 7;

/** Days in a row the player may miss and find the card as it was: the game asks for patience, and there are dishes that take that long. */
export const LOYALTY_DAYS_OFF = 1;

/**
 * Each finished card makes the next one pay more coins, up to this one. From here on
 * they all pay the same: growing forever would double the coins of whoever
 * plays once a day (docs/decisions.md, 2026-12-22, cartão fidelidade).
 */
export const BEST_LOYALTY_CARD = 5;

/** How many times the coins of the card each day pays. The first six add up to 6. */
const COINS_BY_DAY = [0.75, 0.85, 0.95, 1.05, 1.15, 1.25, 4];
/** Most Diamonds wait for the end of the card, enough for a boost at once; one comes early, for who is starting again.
 * The same on every card: Diamonds are scarce, and their prices do not follow the level as the ones in coins do. */
const DIAMONDS_BY_DAY = [0, 0, 1, 0, 1, 2, 5];

/** What stamp `stamp` (1..STAMPS_PER_CARD) of card `card` (1, 2, 3...) pays. No XP: it sets the pace of the levels. */
export function loyaltyReward({ card, stamp, level }: { card: number; stamp: number; level: number }): LevelReward {
  const tier = Math.min(card, BEST_LOYALTY_CARD);
  const coins = Math.round((200 + 50 * tier) * level * COINS_BY_DAY[stamp - 1]);
  return { coins, premium: DIAMONDS_BY_DAY[stamp - 1] };
}
