import type { PlayContext } from "../pipeline/context";

/** The player read what was said in their own café (GDD §12): it is not kept for them any longer. */
export async function hearWords(ctx: PlayContext, lineIds: readonly string[]): Promise<void> {
  await ctx.social.hearLines({ hostId: ctx.playerId, ids: lineIds, now: ctx.now });
}
