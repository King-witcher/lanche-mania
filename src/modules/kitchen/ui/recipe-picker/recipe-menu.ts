import type { Recipe, RecipeKey, RecipeStyle } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";

export type StyleFilter = RecipeStyle | "all";

type MenuQuery = {
  playerLevel: number;
  filter: StyleFilter;
  /** Dish the current mission asks for: it comes first. */
  wantedRecipeKey?: RecipeKey;
  /** The one dish on the board, for who is cooking for the first time. */
  onlyRecipeKey?: RecipeKey;
};

/**
 * Dishes on the board: the unlocked ones, then a peek at the next level that
 * brings something new. Later ones stay out, they would only be noise.
 */
export function recipeMenu(recipes: readonly Recipe[], { playerLevel, filter, wantedRecipeKey, onlyRecipeKey }: MenuQuery): Recipe[] {
  if (onlyRecipeKey) return recipes.filter(({ key }) => key === onlyRecipeKey);
  const locked = recipes.filter((r) => r.unlockLevel > playerLevel);
  const nextLevel = Math.min(...locked.map((r) => r.unlockLevel));

  // Newest first: they are what the player just earned, and what usually pays best at their level.
  // Being short of coins does not move a card, so the board stays put as the balance changes.
  const unlocked = recipes.filter((r) => r.unlockLevel <= playerLevel).sort((a, b) => b.unlockLevel - a.unlockLevel);
  const menu = [...unlocked, ...locked.filter((r) => r.unlockLevel === nextLevel)];

  const isWanted = (r: Recipe) => Number(r.key === wantedRecipeKey);
  return menu.filter((r) => filter === "all" || r.style === filter).sort((a, b) => isWanted(b) - isWanted(a));
}

/** What a whole batch brings in, once customers have eaten all of it. */
export function batchEarnings(recipe: Recipe) {
  const { servings, pricePerServing, xpPerServing, cost } = recipe;
  const gross = servings * pricePerServing;
  return { gross, profit: gross - cost, xp: servings * xpPerServing };
}

/** How long a batch feeds the hall as the only dish for sale, in whole minutes; null when nobody comes. */
export function batchLastsMs({ servings }: Pick<Recipe, "servings">, customersPerHour: number): number | null {
  if (customersPerHour <= 0) return null;
  const minutes = ((servings / customersPerHour) * HOUR) / MINUTE;
  return Math.max(1, Math.round(minutes)) * MINUTE;
}
