/**
 * Public API of the catalog module. Pure data + lookups: safe to import
 * from any module, on server or client.
 */
import { CUSTOMERS, WAITERS } from "./content/characters";
import { CHALLENGES } from "./content/challenges";
import { DECOR_SETS } from "./content/decor-sets";
import { DOORS } from "./content/doors";
import { DECOR_AFTER_EVENT, EVENT_COLLECTIONS, eventGrowth } from "./content/event-collections";
import { ALL_FURNITURE, FURNITURE, furnitureRefund } from "./content/furniture";
import { MISSIONS } from "./content/missions";
import { COLORED_PAINTS, PAINTS } from "./content/paints";
import { EXPANSIONS } from "./content/progression";
import { RECIPES } from "./content/recipes";
import { RESIDENTS } from "./content/residents";
import { SPECIAL_CHALLENGES } from "./content/special-challenges";
import { STYLE_LINES } from "./content/style-lines";
import { SUPPLIES } from "./content/supplies";
import { XP_BOOST_PACKS } from "./content/xp-boost";
import type { ChallengeTemplate, SpecialChallenge } from "./challenge-types";
import type { Resident } from "./resident-types";
import type { Supply } from "./supply-types";
import type {
  Character,
  DecorSet,
  Expansion,
  Furniture,
  Mission,
  Price,
  Recipe,
  EventCollection,
  StyleLine,
  StyleLineKey,
  Surface,
  XpBoostPack,
} from "./types";

export type * from "./challenge-types";
export type * from "./release-types";
export type * from "./resident-types";
export type * from "./supply-types";
export type * from "./types";
export { RECIPES } from "./content/recipes";
export { CUSTOMERS, WAITERS } from "./content/characters";
export { CHARMED_LINES } from "./content/charmed-lines";
export { DIALOGUES } from "./content/dialogues";
export { DECOR_SETS } from "./content/decor-sets";
export { DOORS } from "./content/doors";
export { DECOR_AFTER_EVENT, EVENT_BASE_LEVEL, EVENT_COLLECTIONS } from "./content/event-collections";
export { ALL_FURNITURE, FURNITURE, furnitureRefund } from "./content/furniture";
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
  FORGIVING_LEVELS,
  MAX_CAFE_SIZE,
  levelForWaiters,
  levelRewardFor,
  maxWaitersForLevel,
  waiterHirePrice,
  xpToReachLevel,
} from "./content/progression";
export { BEST_LOYALTY_CARD, loyaltyReward, STAMPS_PER_CARD } from "./content/loyalty";
export { PATCH_NOTE_KINDS, RELEASES } from "./content/releases";
export { RESIDENTS, RESIDENTS_AHEAD, RESIDENTS_IN_CITY } from "./content/residents";
export { STAR_VISIT } from "./content/star-visit";
export { recipeAtStove, STOVE_LEVELS } from "./content/stove-levels";
export { XP_BOOST_MULTIPLIER, XP_BOOST_PACKS, xpBoostServings } from "./content/xp-boost";
export { STARTING_STATE } from "./content/starting-state";
export { STYLE_LINES } from "./content/style-lines";
export { COMFORT_LEVELS, findComfort } from "./content/comfort";
export { worthInRoom } from "./content/room-worth";
export { PAIR_EXTRA, POTION_MAX_SHARE, POTIONS, SEASONINGS, seasoningBonus, SUPPLIES } from "./content/supplies";
export {
  CITY_LOTS,
  CLEAN_MESS_WORTH,
  HELPS_PER_NEIGHBOR,
  type HelpReward,
  hostServingXp,
  MAX_MESSES,
  MESS_EVERY_MS,
  messHelpReward,
  NEIGHBOR_RATING_WORTH,
  NEIGHBOR_TALK_LEVEL,
  NEIGHBOR_WINDOW_MS,
  neighborAppetite,
  neighborOrderLimit,
  RATING_WINDOW_MS,
  RATINGS_PER_NEIGHBOR,
  ratingXp,
  stoveHelpReward,
  TABLE_MESSES,
  visitorServingXp,
} from "./content/neighbors";

/** Everything bought once and applied to the whole café, always on sale. */
export const SURFACES: readonly Surface[] = [...PAINTS, ...DOORS];
/** Every floor, wall and door a café can have: the other colors and the ones of events too. */
export const ALL_SURFACES: readonly Surface[] = [...SURFACES, ...COLORED_PAINTS, ...EVENT_COLLECTIONS.flatMap(({ surfaces }) => surfaces)];

function indexBy<T extends { key: string }>(items: readonly T[]): ReadonlyMap<string, T> {
  return new Map(items.map((item) => [item.key, item]));
}

const recipesByKey = indexBy(RECIPES);
const furnitureByKey = indexBy(ALL_FURNITURE);
const surfacesByKey = indexBy(ALL_SURFACES);
const suppliesByKey = indexBy(SUPPLIES);
const missionsByKey = indexBy(MISSIONS);
const challengesByKey = indexBy<ChallengeTemplate | SpecialChallenge>([...CHALLENGES, ...SPECIAL_CHALLENGES]);
const customersByKey = indexBy(CUSTOMERS);
const residentsByKey = indexBy(RESIDENTS);

const linesByKey = Object.fromEntries(STYLE_LINES.map((line) => [line.key, line])) as Record<StyleLineKey, StyleLine>;
export const styleLine = (key: StyleLineKey): StyleLine => linesByKey[key];

/** Lookups return undefined for unknown keys; callers decide how to fail. */
export const findRecipe = (key: string): Recipe | undefined => recipesByKey.get(key);
export const findFurniture = (key: string): Furniture | undefined => furnitureByKey.get(key);
export const findSurface = (key: string): Surface | undefined => surfacesByKey.get(key);
/** The piece the shop sells for this one: itself, the first level of an improved stove or the first color. */
export const shopKeyOf = (key: string): string =>
  findFurniture(key)?.stove?.modelKey ?? (findFurniture(key) ?? findSurface(key))?.color?.modelKey ?? key;
/** A piece in every color it comes in, the first one in front; empty when it has only one. */
export function colorsOf<Piece extends Furniture | Surface>({ color }: Piece): Piece[] {
  if (!color) return [];
  return [...ALL_FURNITURE, ...ALL_SURFACES].filter((piece): piece is Piece => piece.color?.modelKey === color.modelKey);
}
/** The event a piece came with; undefined for what is always on sale. */
export const eventCollectionOf = (key: string): EventCollection | undefined =>
  EVENT_COLLECTIONS.find(({ furniture, surfaces }) => [...furniture, ...surfaces].some((piece) => piece.key === key));
export const isEventOpen = ({ startsAt, endsAt }: EventCollection, nowMs: number): boolean =>
  Date.parse(startsAt) <= nowMs && nowMs < Date.parse(endsAt);
export const decorAfterEvent = ({ decorAfter }: EventCollection, key: string): number => decorAfter?.[key] ?? DECOR_AFTER_EVENT;
/**
 * The looks of a piece at a given time, in the room of a player of this level. Only the ones of an event change: they
 * follow the level while it lasts, and are worth very little once it is over (GDD §8).
 */
export function decorScoreAt({ key, decorScore }: Furniture | Surface, nowMs: number, ownerLevel: number): number {
  const event = eventCollectionOf(key);
  if (!event) return decorScore;
  return isEventOpen(event, nowMs) ? Math.round(decorScore * eventGrowth(ownerLevel)) : decorAfterEvent(event, key);
}
/** Coins of a price that follows the level are rounded to this. */
const PRICE_STEP = 100;
/**
 * What the shop asks a player of this level. Only the pieces of an event follow the level, and only in coins: Diamonds
 * are worth the same at any level. Selling gives back half of `price`, never of this: otherwise a piece bought early would sell for more than it cost.
 */
export function priceAt({ key, price }: Furniture | Surface, playerLevel: number): Price {
  if (price.currency !== "coins" || !eventCollectionOf(key)) return price;
  return { currency: price.currency, amount: Math.round((price.amount * eventGrowth(playerLevel)) / PRICE_STEP) * PRICE_STEP };
}
/** Only one floor and one wall show at a time, and they are not resold: whoever has one gets its other colors for a part of the price. */
const OTHER_COLOR_SHARE = 0.2;
export const otherColorPrice = ({ currency, amount }: Price): Price => ({ currency, amount: Math.round(amount * OTHER_COLOR_SHARE) });
/** Whether every copy counts, and not only the first ones. A piece of an event loses that with it. */
export function stacksAt({ key, stacks = false }: Furniture, nowMs: number): boolean {
  const event = eventCollectionOf(key);
  return stacks && (!event || isEventOpen(event, nowMs));
}
/** On sale now, the one that ends first in front. */
export const openEvents = (nowMs: number): EventCollection[] =>
  EVENT_COLLECTIONS.filter((collection) => isEventOpen(collection, nowMs)).sort((a, b) => Date.parse(a.endsAt) - Date.parse(b.endsAt));
/** The sets a piece is part of. */
export const setsWith = (furnitureKey: string): DecorSet[] => DECOR_SETS.filter(({ pieces }) => pieces.includes(furnitureKey));
/** The next level of a stove and what it takes to get there; undefined at the last one, for the plain stove and for any other piece. */
export function stoveUpgradeOf({ stove, price }: Furniture): { to: Furniture; price: Price } | undefined {
  const to = stove && ALL_FURNITURE.find((f) => f.stove?.modelKey === stove.modelKey && f.stove.level === stove.level + 1);
  return to && { to, price: { currency: price.currency, amount: to.price.amount - price.amount } };
}
/**
 * What a piece may be swapped for, on the spot: the plain stove for any model, a counter for any other one. It costs
 * the same as selling it and buying the other, so a much cheaper one gives coins back (`price` below 0).
 */
export function swapsOf({ key, kind, stove, price }: Furniture): { to: Furniture; price: Price }[] {
  const refund = furnitureRefund(price);
  const isOption = (to: Furniture) =>
    kind === "counter" ? to.kind === "counter" && to.key !== key : stove?.level === 0 && to.stove?.level === 1;
  return FURNITURE.filter((to) => isOption(to) && to.price.currency === refund.currency).map((to) => ({
    to,
    price: { currency: refund.currency, amount: to.price.amount - refund.amount },
  }));
}
export const findSupply = (key: string): Supply | undefined => suppliesByKey.get(key);
export const findMission = (key: string): Mission | undefined => missionsByKey.get(key);
/** What a drawn or a launched challenge says. */
export const findChallenge = (key: string): ChallengeTemplate | SpecialChallenge | undefined => challengesByKey.get(key);
export const findResident = (key: string): Resident | undefined => residentsByKey.get(key);
export const findCustomer = (key: string): Character | undefined => customersByKey.get(key);
export const findExpansion = (tier: number): Expansion | undefined => EXPANSIONS.find((e) => e.tier === tier);
export const findXpBoostPack = (key: string): XpBoostPack | undefined => XP_BOOST_PACKS.find((pack) => pack.key === key);
/** Hired waiters are stored by name. */
export const findWaiter = (name: string): Character | undefined => WAITERS.find((waiter) => waiter.name === name);
