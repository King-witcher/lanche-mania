import { xpPerServing, type Recipe, type RecipeKey, type RecipeStyle } from "@/modules/catalog";

export type StyleFilter = RecipeStyle | "all";

type MenuQuery = {
  playerLevel: number;
  filter: StyleFilter;
  /** Dish the current mission asks for: it comes first. */
  wantedRecipeKey?: RecipeKey;
};

/**
 * Dishes on the board: the unlocked ones, then a peek at the next level that
 * brings something new. Later ones stay out, they would only be noise.
 */
export function recipeMenu(recipes: readonly Recipe[], { playerLevel, filter, wantedRecipeKey }: MenuQuery): Recipe[] {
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
  const { servings, pricePerServing, cost } = recipe;
  const gross = servings * pricePerServing;
  return { gross, profit: gross - cost, xp: servings * xpPerServing(recipe) };
}
