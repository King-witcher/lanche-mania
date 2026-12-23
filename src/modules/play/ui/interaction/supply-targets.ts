import { findRecipe, seasoningBonus, type Supply, SUPPLIES } from "@/modules/catalog";
import { bonusIfSeasoned, formatDuration, type KitchenView, type Pantry, potionSavingAt, quantityOf, stoveStatusAt } from "@/modules/kitchen/client";
import { MINUTE } from "@/shared/kernel/time";

/** Where a supply can be used now, by item id, and what it gives there: "+2" on a counter, "−1 h" on a stove. */
export type SupplyTargets = Readonly<Record<string, string>>;

export function supplyTargets(supply: Supply, { stoves, counters }: KitchenView, nowMs: number): SupplyTargets {
  if (supply.kind === "seasoning") {
    const bonuses = counters.map((counter) => ({ id: counter.id, bonus: bonusIfSeasoned(counter, supply) }));
    return Object.fromEntries(bonuses.filter(({ bonus }) => bonus > 0).map(({ id, bonus }) => [id, `+${bonus}`]));
  }
  const savings = stoves.map((stove) => ({ id: stove.id, saving: potionSavingAt(stove, supply.savesMs, nowMs) }));
  return Object.fromEntries(savings.filter(({ saving }) => saving > 0).map(({ id, saving }) => [id, `−${inMinutes(saving)}`]));
}

/** Why the supply has no target now. */
export function whyNoTarget(supply: Supply, { stoves, counters }: KitchenView, nowMs: number): string {
  if (supply.kind === "potion") {
    return stoves.some((stove) => stoveStatusAt(stove, nowMs) === "cooking") ? "já tem poção" : "nada no fogo";
  }
  const dishes = counters.flatMap(({ recipeKey }) => (recipeKey && findRecipe(recipeKey)) || []);
  if (dishes.some((dish) => seasoningBonus(supply, dish) > 0)) return "já temperado";
  // The sweet ones also go on some drinks: "no sweet" would not be the whole reason.
  return supply.course === "savory" ? "sem salgado" : "sem prato certo";
}

/** Without the seconds, which would not stop changing over the stove. */
const inMinutes = (ms: number) => formatDuration(Math.ceil(ms / MINUTE) * MINUTE);

/** What the player has in the pantry, in the order of the catalog. */
export const suppliesIn = (pantry: Pantry): Supply[] => SUPPLIES.filter(({ key }) => quantityOf(pantry, key) > 0);
