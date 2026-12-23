import type { Recipe, StoveLevel } from "../types";

type StoveLevelRule = {
  /** Player level to improve a stove to it. */
  unlockLevel: number;
  /** Multiplies the cooking time. */
  cookTime: number;
  /** Multiplies the servings. */
  servings: number;
};

/**
 * Checked by simulation (docs/decisions/economia.md, 2026-12-22): with every stove
 * improved, level 30 comes 1 to 14% sooner. Time helps who comes back often;
 * servings, who plays once or twice a day.
 */
export const STOVE_LEVELS: Record<StoveLevel, StoveLevelRule> = {
  1: { unlockLevel: 1, cookTime: 1, servings: 1 },
  2: { unlockLevel: 11, cookTime: 0.9, servings: 1.05 },
  3: { unlockLevel: 22, cookTime: 0.8, servings: 1.1 },
};

/**
 * The recipe as this stove makes it. The time saved goes to `freshMs`: the dish
 * never spoils earlier for being ready sooner, so who plays once a day loses nothing.
 */
export function recipeAtStove(recipe: Recipe, level: StoveLevel): Recipe {
  const rule = STOVE_LEVELS[level];
  const cookMs = Math.round(recipe.cookMs * rule.cookTime);
  return {
    ...recipe,
    cookMs,
    freshMs: recipe.freshMs + recipe.cookMs - cookMs,
    servings: Math.round(recipe.servings * rule.servings),
  };
}
