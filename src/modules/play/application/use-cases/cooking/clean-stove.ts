import type { PlayContext } from "../../pipeline/context";
import type { StoveArgs } from "./stove-args";

/** Throws away a spoiled dish (no refund). */
export async function cleanStove(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  await ctx.kitchen.cleanStove({ playerId: ctx.playerId, stoveId, now: ctx.now });
}
