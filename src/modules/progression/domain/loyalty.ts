import { STAMPS_PER_CARD } from "@/modules/catalog";
import { DAY, HOUR } from "@/shared/kernel";

/** All the stamps the player ever got; null `lastStampedAt` before the first one. */
export type LoyaltyState = { stamps: number; lastStampedAt: Date | null };

/** Brasília time has no daylight saving. */
const UTC_OFFSET_MS = -3 * HOUR;
/** The day turns at 4 am, so playing past midnight still counts as the same day. */
const DAY_TURNS_AT_MS = 4 * HOUR;

function loyaltyDay(date: Date): number {
  return Math.floor((date.getTime() + UTC_OFFSET_MS - DAY_TURNS_AT_MS) / DAY);
}

/** One stamp a day. Missing days costs nothing: the card waits. */
export function canStamp({ lastStampedAt }: LoyaltyState, now: Date): boolean {
  return !lastStampedAt || loyaltyDay(now) > loyaltyDay(lastStampedAt);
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
