import type { Recipe, RecipeKey, RecipeStyle } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";

/** `missing`: what is neither on a counter nor on a stove, for who wants a more varied menu. */
export type MenuFilter = RecipeStyle | "all" | "missing";

type MenuQuery = {
  playerLevel: number;
  filter: MenuFilter;
  /** Dishes on the counters and on the stoves. */
  presentKeys: ReadonlySet<RecipeKey>;
  /** Dishes of an event: they come before the others the player can cook, whatever their level. */
  eventKeys?: ReadonlySet<RecipeKey>;
  /** Dish the current mission asks for: it comes first. */
  wantedRecipeKey?: RecipeKey;
  /** The one dish on the board, for who is cooking for the first time. */
  onlyRecipeKey?: RecipeKey;
};

/**
 * Dishes on the board: the unlocked ones, then a peek at the next level that
 * brings something new. Later ones stay out, they would only be noise.
 */
export function recipeMenu(
  recipes: readonly Recipe[],
  { playerLevel, filter, presentKeys, eventKeys, wantedRecipeKey, onlyRecipeKey }: MenuQuery,
): Recipe[] {
  if (onlyRecipeKey) return recipes.filter(({ key }) => key === onlyRecipeKey);
  const locked = recipes.filter((r) => r.unlockLevel > playerLevel);
  const nextLevel = Math.min(...locked.map((r) => r.unlockLevel));

  // Newest first: they are what the player just earned, and what usually pays best at their level.
  // Being short of coins does not move a card, so the board stays put as the balance changes.
  // Before them, the dishes of an event: they are there for a few days only.
  const isOfEvent = (r: Recipe) => Number(eventKeys?.has(r.key) ?? false);
  const unlocked = recipes
    .filter((r) => r.unlockLevel <= playerLevel)
    .sort((a, b) => isOfEvent(b) - isOfEvent(a) || b.unlockLevel - a.unlockLevel);
  const menu = [...unlocked, ...locked.filter((r) => r.unlockLevel === nextLevel)];

  const isWanted = (r: Recipe) => Number(r.key === wantedRecipeKey);
  const isListed = (r: Recipe) => {
    if (filter === "all") return true;
    return filter === "missing" ? !presentKeys.has(r.key) && r.unlockLevel <= playerLevel : r.style === filter;
  };
  return menu.filter(isListed).sort((a, b) => isWanted(b) - isWanted(a));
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
