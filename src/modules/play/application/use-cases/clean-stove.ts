import type { PlayContext } from "../context";
import type { StoveArgs } from "./complete-prep-step";

/** Throws away a spoiled dish (no refund). */
export async function cleanStove(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  await ctx.kitchen.cleanStove({ playerId: ctx.playerId, stoveId, now: ctx.now });
}
