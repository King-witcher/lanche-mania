import { type LevelReward, LOYALTY_DAYS_OFF, STAMPS_PER_CARD } from "@/modules/catalog";
import { gameDay } from "./game-day";

/** `stamps` counts the finished cards and the one in progress, not what a long absence took; null `lastStampedAt` before the first one. */
export type LoyaltyState = {
  stamps: number;
  lastStampedAt: Date | null;
  /** What each stamp of the last card paid, in order: it followed the level of that day. */
  cardRewards: LevelReward[];
};

/** One stamp a day. */
export function canStamp({ lastStampedAt }: Pick<LoyaltyState, "lastStampedAt">, now: Date): boolean {
  return !lastStampedAt || gameDay(now) > gameDay(lastStampedAt);
}

/**
 * The stamps that still count: more days missed in a row than the days off send
 * the card in progress back to its first place. The finished ones stay, and so does how much this one pays.
 */
export function stampsKept({ stamps, lastStampedAt }: Pick<LoyaltyState, "stamps" | "lastStampedAt">, now: Date): number {
  const daysMissed = lastStampedAt === null ? 0 : gameDay(now) - gameDay(lastStampedAt) - 1;
  return daysMissed > LOYALTY_DAYS_OFF ? stamps - (stamps % STAMPS_PER_CARD) : stamps;
}

/** Card (1, 2, 3...) and place on it (1..STAMPS_PER_CARD) of the player's `nth` stamp. */
export function stampPlace(nth: number): { card: number; stamp: number } {
  return { card: Math.floor((nth - 1) / STAMPS_PER_CARD) + 1, stamp: ((nth - 1) % STAMPS_PER_CARD) + 1 };
}

/** The rewards of the card with one more stamp; the first of a card starts the list again. */
export function withReward(cardRewards: readonly LevelReward[], stamp: number, reward: LevelReward): LevelReward[] {
  return stamp === 1 ? [reward] : [...cardRewards, reward];
}

/** The card to show: a finished one stays in sight until the next can be started. */
export function currentCard({ stamps, canStamp: stampable }: { stamps: number; canStamp: boolean }): { card: number; filled: number } {
  const { card, stamp } = stampPlace(stampable ? stamps + 1 : Math.max(1, stamps));
  return { card, filled: stampable ? stamp - 1 : stamp };
}
