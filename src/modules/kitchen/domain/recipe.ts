import { eventCollectionOf, findRecipe, isEventOpen, type Recipe } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export function requireRecipe(key: string): Recipe {
  const recipe = findRecipe(key);
  if (!recipe) throw new DomainError("kitchen.unknown_recipe", undefined, { recipeKey: key });
  return recipe;
}

/** A dish of an event only goes on the fire while it lasts. What is already cooking or on a counter is not asked again. */
export function ensureInSeason({ key }: Recipe, now: Date): void {
  const event = eventCollectionOf(key);
  if (event && !isEventOpen(event, now.getTime())) throw new DomainError("kitchen.event_over", undefined, { recipeKey: key });
}
