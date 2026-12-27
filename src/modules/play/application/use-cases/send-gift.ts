import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";

export type SendGiftArgs = { giftId: string; neighborId: string; furnitureKey: string; note: string };

/** A keepsake for a neighbor (GDD §12), paid by whoever gives it. It earns nothing: no XP, no coins, no mission. */
export async function sendGift(ctx: PlayContext, { giftId, neighborId, furnitureKey, note }: SendGiftArgs): Promise<void> {
  const { playerId, now } = ctx;
  // Without progress they never opened the game: there is no mailbox yet.
  const [progress] = await ctx.progression.listLevels([neighborId]);
  ensure(progress, SocialError.neighborNotFound);
  const senderLevel = await playerLevel(ctx);
  const sent = await ctx.social.sendGift({ giftId, senderId: playerId, senderLevel, recipientId: neighborId, furnitureKey, note, now });
  if (sent) await ctx.economy.debit({ playerId, ...sent.price, reason: "neighbor_gift", ref: giftId, now });
}
