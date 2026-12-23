import { recipeAtStove, type RecipeKey, type StoveLevel } from "@/modules/catalog";
import { requireRecipe } from "../../domain/recipe";
import { chooseRecipe as chooseRecipeOn } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type ChooseRecipeInput = {
  playerId: string;
  stoveId: string;
  recipeKey: RecipeKey;
  playerLevel: number;
  stoveLevel: StoveLevel;
  now: Date;
};

/** Returns the coin cost; `play` debits it in the same transaction. */
export async function chooseRecipe(
  { stoves }: KitchenDeps,
  { playerId, stoveId, recipeKey, playerLevel, stoveLevel, now }: ChooseRecipeInput,
): Promise<{ cost: number }> {
  const stove = await loadStove(stoves, playerId, stoveId);
  await stoves.save(playerId, chooseRecipeOn(stove, recipeKey, { playerLevel, stoveLevel }, now), now);
  return { cost: recipeAtStove(requireRecipe(recipeKey), stoveLevel).cost };
}
