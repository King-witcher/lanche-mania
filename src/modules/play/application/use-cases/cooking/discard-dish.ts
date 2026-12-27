import type { PlayContext } from "../../pipeline/context";
import type { StoveArgs } from "./stove-args";

/** Throws away a cooking or ready dish: no refund and no mission progress (GDD §4). */
export async function discardDish(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  await ctx.kitchen.discardDish({ playerId: ctx.playerId, stoveId, now: ctx.now });
}
