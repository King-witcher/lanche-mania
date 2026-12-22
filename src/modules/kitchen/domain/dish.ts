import type { RecipeKey } from "@/modules/catalog";

/** A cooked dish leaving the stove, on its way to a counter. */
export type Dish = {
  recipeKey: RecipeKey;
  servings: number;
  pricePerServing: number;
  xp: number;
};
