import { STAMPS_PER_CARD } from "@/modules/catalog";
import { gameDay } from "./game-day";

/** All the stamps the player ever got; null `lastStampedAt` before the first one. */
export type LoyaltyState = { stamps: number; lastStampedAt: Date | null };

/** One stamp a day. Missing days costs nothing: the card waits. */
export function canStamp({ lastStampedAt }: LoyaltyState, now: Date): boolean {
  return !lastStampedAt || gameDay(now) > gameDay(lastStampedAt);
}

/** Card (1, 2, 3...) and place on it (1..STAMPS_PER_CARD) of the player's `nth` stamp. */
export function stampPlace(nth: number): { card: number; stamp: number } {
  return { card: Math.floor((nth - 1) / STAMPS_PER_CARD) + 1, stamp: ((nth - 1) % STAMPS_PER_CARD) + 1 };
}

/** The card to show: a finished one stays in sight until the next can be started. */
export function currentCard({ stamps, canStamp: stampable }: { stamps: number; canStamp: boolean }): { card: number; filled: number } {
  const { card, stamp } = stampPlace(stampable ? stamps + 1 : Math.max(1, stamps));
  return { card, filled: stampable ? stamp - 1 : stamp };
}
