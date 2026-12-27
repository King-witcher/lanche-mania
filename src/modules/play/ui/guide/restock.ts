import { findRecipe, RECIPES, type RecipeKey } from "@/modules/catalog";
import { stoveStatusAt } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { servingsOnCounters } from "../../domain/servings";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import type { NextStep } from "./guide-types";

/** Food for less than this on the counters, and it is worth starting something quick. */
const LOW_STOCK_MS = 15 * MINUTE;

export type Restock = { step: NextStep; recipeKey: RecipeKey };

/**
 * Something to do while every mission only waits: a quick dish on an idle
 * stove, when the counters empty soon. Null when there is enough food, no
 * stove, or no counter that could take it.
 */
export function restock({ kitchen, dining, wallet, progress }: GameSnapshot, nowMs: number): Restock | null {
  const { stoves, counters } = kitchen;
  const idle = stoves.find((stove) => stoveStatusAt(stove, nowMs) === "empty");
  if (!idle || dining.customersPerHour <= 0) return null;

  const cooking = stoves.flatMap(({ recipeKey }) => (recipeKey && findRecipe(recipeKey)) || []);
  const soon = cooking.filter(({ style }) => style === "quick").reduce((sum, { servings }) => sum + servings, 0);
  const lastsMs = ((servingsOnCounters(kitchen) + soon) / dining.customersPerHour) * HOUR;
  if (lastsMs >= LOW_STOCK_MS) return null;

  const isOnCounter = (key: RecipeKey) => counters.some(({ recipeKey }) => recipeKey === key);
  // Dishes on the way that no counter has yet will take an empty one each.
  const onTheWay = new Set(cooking.map(({ key }) => key).filter((key) => !isOnCounter(key)));
  const emptyCounters = counters.filter(({ servings }) => servings === 0).length;
  const fits = (key: RecipeKey) => isOnCounter(key) || onTheWay.has(key) || emptyCounters > onTheWay.size;

  const dishes = RECIPES.filter(
    ({ key, style, unlockLevel, cost }) => style === "quick" && unlockLevel <= progress.level && cost <= wallet.coins && fits(key),
  );
  // One that is not for sale yet makes the menu more varied too.
  const dish = dishes.findLast(({ key }) => !isOnCounter(key) && !onTheWay.has(key)) ?? dishes.at(-1);
  if (!dish) return null;
  return {
    step: { text: `O balcão esvazia logo: toque no fogão e escolha ${dish.name}.`, target: { kind: "stove", stoveId: idle.id } },
    recipeKey: dish.key,
  };
}
