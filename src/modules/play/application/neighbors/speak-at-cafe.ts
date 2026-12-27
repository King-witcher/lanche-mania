import type { PlayContext } from "../pipeline/context";
import { playerLevel } from "../lookups/player-level";

/** Says something at a café, the player's own or a neighbor's (GDD §12). */
export async function speakAtCafe(ctx: PlayContext, { hostId, lineId, text }: { hostId: string; lineId: string; text: string }): Promise<void> {
  const speakerLevel = await playerLevel(ctx);
  await ctx.social.speak({ lineId, speakerId: ctx.playerId, speakerLevel, hostId, text, now: ctx.now });
}
