import { findKeepsake, GIFT_SAME_NEIGHBOR_MS, type Keepsake } from "@/modules/catalog";
import { DomainError, ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

/** What the limits look at: the last presents of a player, and all those still wrapped. Time in ms epoch. */
export type SentGift = { recipientId: string; sentAt: number; isOpened: boolean };

/** Why a player may not give this neighbor a present now. */
export type GiftWait =
  /** The last one is still wrapped: nobody piles presents up in a mailbox. */
  | { because: "still_wrapped" }
  /** They got one a few days ago. Nobody else has to wait for that. */
  | { because: "same_neighbor"; until: number };

/** Presents sent after this still count. */
export const giftsSince = (now: Date): Date => new Date(now.getTime() - GIFT_SAME_NEIGHBOR_MS);

/** null when the player may give one. The screen uses the same rule, to say it before the player chooses. */
export function giftWait(sent: readonly SentGift[], recipientId: string, nowMs: number): GiftWait | null {
  const toThem = sent.filter((gift) => gift.recipientId === recipientId);
  if (toThem.some(({ isOpened }) => !isOpened)) return { because: "still_wrapped" };
  const until = Math.max(0, ...toThem.map(({ sentAt }) => sentAt + GIFT_SAME_NEIGHBOR_MS));
  return until > nowMs ? { because: "same_neighbor", until } : null;
}

const WAIT_ERRORS = {
  still_wrapped: SocialError.giftStillWrapped,
  same_neighbor: SocialError.giftSameNeighbor,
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
