import type { PlayContext } from "../../pipeline/context";

export type ReadLetterArgs = { letterId: string };

/** The player opened a letter from their own mailbox. */
export async function readLetter(ctx: PlayContext, { letterId }: ReadLetterArgs): Promise<void> {
  await ctx.social.readLetter({ letterId, playerId: ctx.playerId, now: ctx.now });
}
