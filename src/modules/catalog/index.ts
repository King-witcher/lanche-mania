/**
 * Public API of the catalog module. Pure data + lookups: safe to import
 * from any module, on server or client.
 */
import { CUSTOMERS, WAITERS } from "./content/characters";
import { CHALLENGES } from "./content/challenges";
import { DOORS } from "./content/doors";
import { FURNITURE } from "./content/furniture";
import { MISSIONS } from "./content/missions";
import { PAINTS } from "./content/paints";
import { EXPANSIONS } from "./content/progression";
import { RECIPES } from "./content/recipes";
import { SPECIAL_CHALLENGES } from "./content/special-challenges";
import { STYLE_LINES } from "./content/style-lines";
import type { ChallengeTemplate, SpecialChallenge } from "./challenge-types";
import type { Character, Expansion, Furniture, Mission, Recipe, StyleLine, StyleLineKey, Surface } from "./types";

export type * from "./challenge-types";
export type * from "./types";
export { RECIPES } from "./content/recipes";
export { CUSTOMERS, WAITERS } from "./content/characters";
export { DIALOGUES } from "./content/dialogues";
export { DOORS } from "./content/doors";
export { FURNITURE, furnitureRefund } from "./content/furniture";
export {
  CHALLENGE_EFFORT,
  CHALLENGES,
  DAILY_SIZES,
  expectedCustomersPerHour,
  LONG_DISH_MS,
  LUXURY_COINS_PER_LEVEL,
  PIECES_OF_A_LINE,
  TIMED_BREAK_DAYS,
} from "./content/challenges";
export { LESSONS, MISSION_SLOTS, MISSIONS } from "./content/missions";
export { SPECIAL_CHALLENGES } from "./content/special-challenges";
export {
  EXPANSIONS,
  MAX_CAFE_SIZE,
  MAX_LEVEL,
  levelRewardFor,
  maxWaitersForLevel,
  waiterHirePrice,
  xpPerServing,
  xpToReachLevel,
} from "./content/progression";
export { BEST_LOYALTY_CARD, loyaltyReward, STAMPS_PER_CARD } from "./content/loyalty";
export { STARTING_STATE } from "./content/starting-state";
export { STYLE_LINES } from "./content/style-lines";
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
const challengesByKey = indexBy<ChallengeTemplate | SpecialChallenge>([...CHALLENGES, ...SPECIAL_CHALLENGES]);
const customersByKey = indexBy(CUSTOMERS);

const linesByKey = Object.fromEntries(STYLE_LINES.map((line) => [line.key, line])) as Record<StyleLineKey, StyleLine>;
export const styleLine = (key: StyleLineKey): StyleLine => linesByKey[key];

/** Lookups return undefined for unknown keys; callers decide how to fail. */
export const findRecipe = (key: string): Recipe | undefined => recipesByKey.get(key);
export const findFurniture = (key: string): Furniture | undefined => furnitureByKey.get(key);
export const findSurface = (key: string): Surface | undefined => surfacesByKey.get(key);
export const findMission = (key: string): Mission | undefined => missionsByKey.get(key);
/** What a drawn or a launched challenge says. */
export const findChallenge = (key: string): ChallengeTemplate | SpecialChallenge | undefined => challengesByKey.get(key);
export const findCustomer = (key: string): Character | undefined => customersByKey.get(key);
export const findExpansion = (tier: number): Expansion | undefined =>
  EXPANSIONS.find((e) => e.tier === tier);
/** Hired waiters are stored by name. */
export const findWaiter = (name: string): Character | undefined => WAITERS.find((waiter) => waiter.name === name);
