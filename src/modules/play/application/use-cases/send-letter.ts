import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";

export type SendLetterArgs = { letterId: string; neighborId: string; text: string };

/** A letter to a neighbor (GDD §12). It goes by mail: from anywhere, with their café open or closed. */
export async function sendLetter(ctx: PlayContext, { letterId, neighborId, text }: SendLetterArgs): Promise<void> {
  // Without progress the player never opened the game: there is no mailbox yet.
  const [progress] = await ctx.progression.listLevels([neighborId]);
  ensure(progress, SocialError.neighborNotFound);
  const senderLevel = await playerLevel(ctx);
  await ctx.social.sendLetter({ letterId, senderId: ctx.playerId, senderLevel, recipientId: neighborId, text, now: ctx.now });
}
