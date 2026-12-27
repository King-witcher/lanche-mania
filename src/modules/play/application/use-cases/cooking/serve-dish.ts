import type { PlayContext } from "../../pipeline/context";
import { recordProgress } from "../../effects/record-progress";
import { stoveLevelOf } from "../../lookups/stove-level";

export type ServeDishArgs = { stoveId: string; counterId?: string };

/** Moves a ready dish to a counter. No XP here: it comes when customers eat (GDD §7). */
export async function serveDish(ctx: PlayContext, { stoveId, counterId }: ServeDishArgs): Promise<void> {
  const { playerId, now } = ctx;
  const stoveLevel = await stoveLevelOf(ctx, stoveId);
  const served = await ctx.kitchen.serveToCounter({ playerId, stoveId, stoveLevel, counterId, now });
  await recordProgress(ctx, [{ type: "recipe_cooked", recipeKey: served.recipeKey, count: 1 }]);
}
