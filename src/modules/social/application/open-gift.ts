import type { SocialDeps } from "./ports";

export type OpenGiftInput = { giftId: string; playerId: string; now: Date };

/** Unwraps a present and answers what was inside, for the caller to deliver; null when it was already open, or is not in this player's mailbox. */
export async function openGift({ gifts }: Pick<SocialDeps, "gifts">, { giftId, playerId, now }: OpenGiftInput): Promise<string | null> {
  return gifts.open(giftId, playerId, now);
}
