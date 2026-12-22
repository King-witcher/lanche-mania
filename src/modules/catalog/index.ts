/**
 * Public API of the catalog module. Pure data + lookups: safe to import
 * from any module, on server or client.
 */
import { FURNITURE, SURFACES } from "./content/furniture";
import { EXPANSIONS, MISSIONS } from "./content/progression";
import { RECIPES } from "./content/recipes";
import type { Expansion, Furniture, Mission, Recipe, Surface } from "./types";

export type * from "./types";
export { RECIPES } from "./content/recipes";
export { FURNITURE, SURFACES } from "./content/furniture";
export {
  EXPANSIONS,
  MAX_LEVEL,
  MISSIONS,
  levelRewardFor,
  maxWaitersForLevel,
  waiterHirePrice,
  xpToReachLevel,
} from "./content/progression";
export { STARTING_STATE } from "./content/starting-state";

function indexBy<T extends { key: string }>(items: readonly T[]): ReadonlyMap<string, T> {
  return new Map(items.map((item) => [item.key, item]));
}

const recipesByKey = indexBy(RECIPES);
const furnitureByKey = indexBy(FURNITURE);
const surfacesByKey = indexBy(SURFACES);
const missionsByKey = indexBy(MISSIONS);

/** Lookups return undefined for unknown keys; callers decide how to fail. */
export const findRecipe = (key: string): Recipe | undefined => recipesByKey.get(key);
export const findFurniture = (key: string): Furniture | undefined => furnitureByKey.get(key);
export const findSurface = (key: string): Surface | undefined => surfacesByKey.get(key);
export const findMission = (key: string): Mission | undefined => missionsByKey.get(key);
export const findExpansion = (tier: number): Expansion | undefined =>
  EXPANSIONS.find((e) => e.tier === tier);
