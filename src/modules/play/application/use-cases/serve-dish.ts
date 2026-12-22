import type { PlayContext } from "../context";
import { grantXpWithRewards } from "../grant-xp-with-rewards";

export type ServeDishArgs = { stoveId: string; counterId?: string };

/** Moves a ready dish to a counter: servings for customers, XP for the player. */
export async function serveDish(ctx: PlayContext, { stoveId, counterId }: ServeDishArgs): Promise<void> {
  const { playerId, now } = ctx;
  const served = await ctx.kitchen.serveToCounter({ playerId, stoveId, counterId, now });
  await grantXpWithRewards(ctx, served.xp, [{ type: "recipe_cooked", recipeKey: served.recipeKey, count: 1 }]);
}
