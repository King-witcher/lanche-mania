/**
 * Public API of the catalog module. Pure data + lookups: safe to import
 * from any module, on server or client.
 */
import { WAITERS } from "./content/characters";
import { DOORS } from "./content/doors";
import { FURNITURE, PAINTS } from "./content/furniture";
import { EXPANSIONS, MISSIONS } from "./content/progression";
import { RECIPES } from "./content/recipes";
import type { Character, Expansion, Furniture, Mission, Recipe, Surface } from "./types";

export type * from "./types";
export { RECIPES } from "./content/recipes";
export { CUSTOMERS, WAITERS } from "./content/characters";
export { DIALOGUES } from "./content/dialogues";
export { DOORS } from "./content/doors";
export { FURNITURE } from "./content/furniture";
export {
  EXPANSIONS,
  MAX_CAFE_SIZE,
  MAX_LEVEL,
  MISSIONS,
  levelRewardFor,
  maxWaitersForLevel,
  waiterHirePrice,
  XP_PER_CUSTOMER_SERVED,
  xpToReachLevel,
} from "./content/progression";
export { STARTING_STATE } from "./content/starting-state";
export {
  CITY_LOTS,
  HELPS_PER_NEIGHBOR,
  NEIGHBOR_WINDOW_MS,
  neighborAppetite,
  neighborHelpReward,
  neighborOrderLimit,
  XP_PER_NEIGHBOR_SERVING,
} from "./content/neighbors";

/** Everything bought once and applied to the whole café. */
export const SURFACES: readonly Surface[] = [...PAINTS, ...DOORS];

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
/** Hired waiters are stored by name. */
export const findWaiter = (name: string): Character | undefined => WAITERS.find((waiter) => waiter.name === name);
