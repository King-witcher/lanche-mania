import { findRecipe, type Recipe } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export function requireRecipe(key: string): Recipe {
  const recipe = findRecipe(key);
  if (!recipe) throw new DomainError("kitchen.unknown_recipe", undefined, { recipeKey: key });
  return recipe;
}
