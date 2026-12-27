import type { PlayContext } from "../../pipeline/context";

export type DiscardServingsArgs = { counterId: string };

/** Empties a counter without selling what is on it (GDD §5). */
export async function discardServings(ctx: PlayContext, { counterId }: DiscardServingsArgs): Promise<void> {
  await ctx.kitchen.discardServings({ playerId: ctx.playerId, counterId, now: ctx.now });
}
