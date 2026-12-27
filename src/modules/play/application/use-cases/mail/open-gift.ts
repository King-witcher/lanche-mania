import type { PlayContext } from "../../pipeline/context";

export type OpenGiftArgs = { giftId: string };

/** The player unwraps a present from their own mailbox: it goes to the chest, once. */
export async function openGift(ctx: PlayContext, { giftId }: OpenGiftArgs): Promise<void> {
  const { playerId, now } = ctx;
  const furnitureKey = await ctx.social.openGift({ giftId, playerId, now });
  if (furnitureKey) await ctx.cafe.addToChest({ playerId, furnitureKey, now });
}
