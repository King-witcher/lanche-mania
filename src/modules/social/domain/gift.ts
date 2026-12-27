import { findKeepsake, GIFT_EVERY_MS, GIFT_SAME_NEIGHBOR_MS, type Keepsake } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/** What the limits look at: the last presents of a player, and all those still wrapped. Time in ms epoch. */
export type SentGift = { recipientId: string; sentAt: number; isOpened: boolean };

/** Why a player may not give this neighbor a present now. */
export type GiftWait =
  /** The last one is still wrapped: nobody piles presents up in a mailbox. */
  | { because: "still_wrapped" }
  /** `same_neighbor`: they got one a few days ago; somebody else may be free sooner. */
  | { because: "same_neighbor" | "too_soon"; until: number };

/** Presents sent after this still count, whoever got them. */
export const giftsSince = (now: Date): Date => new Date(now.getTime() - Math.max(GIFT_EVERY_MS, GIFT_SAME_NEIGHBOR_MS));

/** null when the player may give one. The screen uses the same rule, to say it before the player chooses. */
export function giftWait(sent: readonly SentGift[], recipientId: string, nowMs: number): GiftWait | null {
  const toThem = sent.filter((gift) => gift.recipientId === recipientId);
  if (toThem.some(({ isOpened }) => !isOpened)) return { because: "still_wrapped" };
  const freeAt = (gifts: readonly SentGift[], everyMs: number) => Math.max(0, ...gifts.map(({ sentAt }) => sentAt + everyMs));
  const anybodyAt = freeAt(sent, GIFT_EVERY_MS);
  const themAt = freeAt(toThem, GIFT_SAME_NEIGHBOR_MS);
  if (Math.max(anybodyAt, themAt) <= nowMs) return null;
  return themAt > anybodyAt ? { because: "same_neighbor", until: themAt } : { because: "too_soon", until: anybodyAt };
}

const WAIT_ERRORS = {
  still_wrapped: SocialError.giftStillWrapped,
  same_neighbor: SocialError.giftSameNeighbor,
  too_soon: SocialError.giftTooSoon,
} as const satisfies Record<GiftWait["because"], string>;

export function assertMayGive(sent: readonly SentGift[], recipientId: string, nowMs: number): void {
  const wait = giftWait(sent, recipientId, nowMs);
  if (wait) throw new DomainError(WAIT_ERRORS[wait.because]);
}

/** Only keepsakes are given, by whoever has the level for them. Whoever gets one may have any level. */
export function requireKeepsake(key: string, senderLevel: number): Keepsake {
  const keepsake = findKeepsake(key);
  ensure(keepsake, SocialError.notAGift, { key });
  ensure(senderLevel >= keepsake.unlockLevel, SocialError.giftLocked, { unlockLevel: keepsake.unlockLevel });
  return keepsake;
}
