import { RECIPES, type RecipeKey } from "@/modules/catalog";
import { hasCounterFor, stoveStatusAt } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { servingsOnCounters } from "../../application/servings";
import type { GameSnapshot } from "../../application/snapshot";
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
  // Closing when the food runs out was the player's choice.
  if (!idle || dining.customersPerHour <= 0 || dining.opening.closesWhenEmpty) return null;

  // Dishes on the way that no counter has yet will take an empty one each.
  const onTheWay = new Set(
    stoves.flatMap(({ recipeKey }) => (recipeKey && !counters.some((c) => c.servings > 0 && c.recipeKey === recipeKey) ? [recipeKey] : [])),
  );
  const emptyCounters = counters.filter(({ servings }) => servings === 0).length;
  const fits = (key: RecipeKey) =>
    counters.some((c) => c.servings > 0 && c.recipeKey === key) ||
    onTheWay.has(key) ||
    (emptyCounters > onTheWay.size && hasCounterFor(counters, key));

  const dish = RECIPES.filter(
    ({ key, style, unlockLevel, cost }) => style === "quick" && unlockLevel <= progress.level && cost <= wallet.coins && fits(key),
  ).at(-1);
  if (!dish) return null;

  const cooking = stoves.filter(({ recipeKey }) => recipeKey === dish.key).length * dish.servings;
  const lastsMs = ((servingsOnCounters(kitchen) + cooking) / dining.customersPerHour) * HOUR;
  if (lastsMs >= LOW_STOCK_MS) return null;
  return {
    step: { text: `O balcão esvazia logo: toque no fogão e escolha ${dish.name}.`, target: { kind: "stove", stoveId: idle.id } },
    recipeKey: dish.key,
  };
}
