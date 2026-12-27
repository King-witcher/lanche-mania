import { giftsSince, type SentGift } from "../domain/gift";
import type { SocialDeps } from "./ports";

export type ListSentGiftsInput = { senderId: string; now: Date };

/** The presents that still count for the limits of whoever sent them. */
export async function listSentGifts({ gifts }: Pick<SocialDeps, "gifts">, { senderId, now }: ListSentGiftsInput): Promise<SentGift[]> {
  return gifts.listSent(senderId, giftsSince(now));
}
