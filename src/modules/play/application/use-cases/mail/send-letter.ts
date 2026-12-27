import type { PlayContext } from "../../pipeline/context";
import { ensureHasCafe } from "../../neighbors/ensure-has-cafe";
import { playerLevel } from "../../lookups/player-level";

export type SendLetterArgs = { letterId: string; neighborId: string; text: string };

/** A letter to a neighbor (GDD §12). It goes by mail, from anywhere. */
export async function sendLetter(ctx: PlayContext, { letterId, neighborId, text }: SendLetterArgs): Promise<void> {
  await ensureHasCafe(ctx, neighborId);
  const senderLevel = await playerLevel(ctx);
  await ctx.social.sendLetter({ letterId, senderId: ctx.playerId, senderLevel, recipientId: neighborId, text, now: ctx.now });
}
