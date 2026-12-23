import { HOUR } from "@/shared/kernel/time";
import type { Potion, Seasoning, Supply } from "../supply-types";
import type { Course, RecipeKey } from "../types";

const sprite = (key: string) => `/sprites/pantry/${key}.png`;

/**
 * Jars that make the servings of a dish pay more (GDD §4). The extra is a fixed
 * number of coins, never a share of the price: so a jar always gives back the
 * same on any dish, except on the few it goes best with.
 *
 * Savory jars are quick: 50 servings, for 60% of what they give back. Sweet
 * ones take longer, since few dishes are sweet and the jar has 80 servings, but
 * they give back twice their price. Checked in docs/decisions/economia.md, 2026-12-23.
 *
 * Coffee takes only cinnamon: vanilla would double its price, and coffee would
 * beat every quick dish for who cooks it again each minute.
 */
export const SEASONINGS: readonly Seasoning[] = [
  {
    kind: "seasoning",
    key: "cheiro_verde",
    name: "Cheiro-verde",
    course: "savory",
    drinks: [],
    unlockLevel: 10,
    bonusPerServing: 1,
    servings: 50,
    pairsWith: ["caldo_verde", "torta_de_frango", "feijoada"],
    price: { currency: "coins", amount: 30 },
    visual: { sprite: sprite("cheiro_verde") },
  },
  {
    kind: "seasoning",
    key: "canela",
    name: "Canela",
    course: "sweet",
    drinks: ["cafe_coado", "milk_shake", "chocolate_quente", "frape_de_cafe"],
    unlockLevel: 12,
    bonusPerServing: 1,
    servings: 80,
    pairsWith: ["bolo_de_fuba", "churros", "banana_split"],
    price: { currency: "coins", amount: 40 },
    visual: { sprite: sprite("canela") },
  },
  {
    kind: "seasoning",
    key: "pimenta",
    name: "Pimenta",
    course: "savory",
    drinks: [],
    unlockLevel: 17,
    bonusPerServing: 2,
    servings: 50,
    pairsWith: ["coxinha", "moqueca", "picanha_na_chapa"],
    price: { currency: "coins", amount: 60 },
    visual: { sprite: sprite("pimenta") },
  },
  {
    kind: "seasoning",
    key: "cravo",
    name: "Cravo",
    course: "sweet",
    drinks: ["suco_de_laranja", "chocolate_quente"],
    unlockLevel: 21,
    bonusPerServing: 2,
    servings: 80,
    pairsWith: ["pudim", "torta_de_limao", "quindim"],
    price: { currency: "coins", amount: 80 },
    visual: { sprite: sprite("cravo") },
  },
  {
    kind: "seasoning",
    key: "acafrao",
    name: "Açafrão",
    course: "savory",
    drinks: [],
    unlockLevel: 23,
    bonusPerServing: 3,
    servings: 50,
    pairsWith: ["bobo_de_camarao", "bacalhoada", "camarao_na_moranga"],
    price: { currency: "coins", amount: 90 },
    visual: { sprite: sprite("acafrao") },
  },
  {
    kind: "seasoning",
    key: "baunilha",
    name: "Baunilha",
    course: "sweet",
    drinks: ["milk_shake", "chocolate_quente", "frape_de_cafe"],
    unlockLevel: 27,
    bonusPerServing: 3,
    servings: 80,
    pairsWith: ["petit_gateau", "bolo_de_festa", "torta_holandesa"],
    price: { currency: "coins", amount: 120 },
    visual: { sprite: sprite("baunilha") },
  },
];

/** Coins more on each serving of a dish the seasoning goes best with. */
const PAIR_BONUS = 1;

/** What a seasoning adds to the price of each serving of this dish; 0 when it does not go on it. */
export function seasoningBonus(
  { course, drinks, bonusPerServing, pairsWith }: Seasoning,
  dish: { key: RecipeKey; course: Course },
): number {
  if (dish.course !== course && !drinks.includes(dish.key)) return 0;
  return bonusPerServing + (pairsWith.includes(dish.key) ? PAIR_BONUS : 0);
}

/** The most a potion takes off a dish: without it, a quick dish would be ready at once, over and over. */
export const POTION_MAX_SHARE = 0.5;

/** Time off a dish that is cooking, one per batch (GDD §4). Each costs about half of what a stove earns in that time. */
export const POTIONS: readonly Potion[] = [
  {
    kind: "potion",
    key: "pocao_ligeira",
    name: "Poção ligeira",
    unlockLevel: 13,
    savesMs: 1 * HOUR,
    price: { currency: "coins", amount: 100 },
    visual: { sprite: sprite("pocao_ligeira") },
  },
  {
    kind: "potion",
    key: "pocao_apressada",
    name: "Poção apressada",
    unlockLevel: 19,
    savesMs: 2 * HOUR,
    price: { currency: "coins", amount: 350 },
    visual: { sprite: sprite("pocao_apressada") },
  },
  {
    kind: "potion",
    key: "pocao_relampago",
    name: "Poção relâmpago",
    unlockLevel: 26,
    savesMs: 3 * HOUR,
    price: { currency: "coins", amount: 800 },
    visual: { sprite: sprite("pocao_relampago") },
  },
];

export const SUPPLIES: readonly Supply[] = [...SEASONINGS, ...POTIONS];
