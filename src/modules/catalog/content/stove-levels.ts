import type { Recipe, StoveLevel } from "../types";

type StoveLevelRule = {
  /** Player level to improve a stove to it. */
  unlockLevel: number;
  /** Multiplies the cooking time. */
  cookTime: number;
  /** Multiplies the servings, and what the ingredients cost. */
  servings: number;
};

/**
 * Checked by simulation (docs/decisions/economia.md, 2026-12-23). Time helps who
 * comes back often; servings, who plays once or twice a day.
 */
export const STOVE_LEVELS: Record<StoveLevel, StoveLevelRule> = {
  0: { unlockLevel: 1, cookTime: 1, servings: 1 },
  // Bought at this level, never improved to it: each model has its own unlock level.
  1: { unlockLevel: 1, cookTime: 0.9, servings: 1.15 },
  2: { unlockLevel: 11, cookTime: 0.8, servings: 1.3 },
  3: { unlockLevel: 22, cookTime: 0.7, servings: 1.5 },
};

/**
 * The recipe as this stove makes it. More servings take more ingredients, so the
 * margin stays the same. The time saved goes to `freshMs`: the dish never spoils
 * earlier for being ready sooner, so who plays once a day loses nothing.
 */
export function recipeAtStove(recipe: Recipe, level: StoveLevel): Recipe {
  const rule = STOVE_LEVELS[level];
  const cookMs = Math.round(recipe.cookMs * rule.cookTime);
  return {
    ...recipe,
    cost: Math.round(recipe.cost * rule.servings),
    cookMs,
    freshMs: recipe.freshMs + recipe.cookMs - cookMs,
    servings: Math.round(recipe.servings * rule.servings),
  };
}
