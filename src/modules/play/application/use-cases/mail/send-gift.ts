import type { PlayContext } from "../../pipeline/context";
import { ensureHasCafe } from "../../neighbors/ensure-has-cafe";
import { playerLevel } from "../../lookups/player-level";

export type SendGiftArgs = { giftId: string; neighborId: string; furnitureKey: string; note: string };

/** A keepsake for a neighbor (GDD §12), paid by whoever gives it. It earns nothing: no XP, no coins, no mission. */
export async function sendGift(ctx: PlayContext, { giftId, neighborId, furnitureKey, note }: SendGiftArgs): Promise<void> {
  const { playerId, now } = ctx;
  await ensureHasCafe(ctx, neighborId);
  const senderLevel = await playerLevel(ctx);
  const sent = await ctx.social.sendGift({ giftId, senderId: playerId, senderLevel, recipientId: neighborId, furnitureKey, note, now });
  if (sent) await ctx.economy.debit({ playerId, ...sent.price, reason: "neighbor_gift", ref: giftId, now });
}
