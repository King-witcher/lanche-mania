import type { PlayContext } from "../context";
import { stoveLevelOf } from "../stove-level";

export type StoveArgs = { stoveId: string };

/** One click of preparation; the last one starts cooking. */
export async function completePrepStep(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  const stoveLevel = await stoveLevelOf(ctx, stoveId);
  await ctx.kitchen.completePrepStep({ playerId: ctx.playerId, stoveId, stoveLevel, now: ctx.now });
}
