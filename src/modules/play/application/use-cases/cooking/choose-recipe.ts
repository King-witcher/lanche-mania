import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";
import { stoveLevelOf } from "../../lookups/stove-level";

export type ChooseRecipeArgs = { stoveId: string; recipeKey: string };

/** Starts a dish at an empty stove and pays its ingredients (GDD §4). */
export async function chooseRecipe(ctx: PlayContext, { stoveId, recipeKey }: ChooseRecipeArgs): Promise<void> {
  const { playerId, now } = ctx;
  const [level, stoveLevel] = await Promise.all([playerLevel(ctx), stoveLevelOf(ctx, stoveId)]);
  // The kitchen validates level and stove state and tells the cost; a failed
  // debit rolls the stove change back with the transaction.
  const { cost } = await ctx.kitchen.chooseRecipe({ playerId, stoveId, recipeKey, playerLevel: level, stoveLevel, now });
  await ctx.economy.debit({ playerId, currency: "coins", amount: cost, reason: "recipe_cost", ref: recipeKey, now });
}
