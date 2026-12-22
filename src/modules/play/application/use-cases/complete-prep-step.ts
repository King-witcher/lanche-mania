import type { PlayContext } from "../context";

export type StoveArgs = { stoveId: string };

/** One click of preparation; the last one starts cooking. */
export async function completePrepStep(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  await ctx.kitchen.completePrepStep({ playerId: ctx.playerId, stoveId, now: ctx.now });
}
