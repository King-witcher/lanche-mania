import type { PlayContext } from "../pipeline/context";
import { playerLevel } from "../lookups/player-level";

/** Says something at a café, the player's own or a neighbor's (GDD §12). */
export async function speakAtCafe(ctx: PlayContext, { hostId, text }: { hostId: string; text: string }): Promise<void> {
  const speakerLevel = await playerLevel(ctx);
  await ctx.social.speak({ speakerId: ctx.playerId, speakerLevel, hostId, text, now: ctx.now });
}
