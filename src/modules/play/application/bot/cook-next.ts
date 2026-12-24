import { findMission, findRecipe, RECIPES, type Recipe } from "@/modules/catalog";
import { customersPerHour, roomFactor } from "@/modules/dining/client";
import { hasCounterFor, rushCostAt, stoveStatusAt, type StoveStatus, type StoveView } from "@/modules/kitchen/client";
import { HOUR, MINUTE } from "@/shared/kernel";
import { hallCapacityOf } from "../hall-capacity";
import { servingsOnCounters } from "../servings";
import type { GameSnapshot } from "../snapshot";
import type { BotAction } from "./bot-action";
import { spareDiamonds } from "./diamonds";
import { chooseDish, type FoodOutlook } from "./menu";

/** Food for less than this on the counters, and none coming in the next few minutes. */
const RUSH_BELOW_MS = 1 * MINUTE;
const RUSH_WAIT_MS = 3 * MINUTE;

/** What there is to do at the stoves, in order: clean, serve, start a dish, rush. */
export function* cookNext(snapshot: GameSnapshot): Generator<BotAction> {
  const { stoves, counters } = snapshot.kitchen;
  const withStatus = (status: StoveStatus) => stoves.filter((stove) => stoveStatusAt(stove, snapshot.serverNow) === status);

  for (const { id } of withStatus("spoiled")) yield { type: "clean", stoveId: id };
  // Two dishes may wait for the same counter: the one that would spoil first gets it.
  for (const { id, recipeKey } of withStatus("ready").sort((a, b) => (a.spoilsAt ?? 0) - (b.spoilsAt ?? 0))) {
    if (recipeKey && hasCounterFor(counters, recipeKey)) yield { type: "serve", stoveId: id };
  }
  for (const empty of withStatus("empty")) {
    const dish = dishFor(empty, snapshot);
    if (dish) yield { type: "cook", stoveId: empty.id, recipeKey: dish.key };
  }
  const rush = rushNext(snapshot);
  if (rush) yield rush;
}

/** The counters are about to run out and nothing is ready: a Diamante brings the next dish now. */
function rushNext(snapshot: GameSnapshot): BotAction | null {
  const { serverNow: nowMs, kitchen, dining } = snapshot;
  const lasts = (servingsOnCounters(kitchen) / Math.max(1, dining.customersPerHour)) * HOUR;
  const [next] = kitchen.stoves
    .filter((stove) => stoveStatusAt(stove, nowMs) === "cooking")
    .sort((a, b) => (a.readyAt ?? 0) - (b.readyAt ?? 0));
  if (!next?.recipeKey || lasts > RUSH_BELOW_MS || (next.readyAt ?? 0) - nowMs < RUSH_WAIT_MS) return null;
  const cost = rushCostAt(next, nowMs);
  if (cost === null || cost > spareDiamonds(snapshot) || !hasCounterFor(kitchen.counters, next.recipeKey)) return null;
  return { type: "rush", stoveId: next.id };
}

function dishFor(stove: StoveView, snapshot: GameSnapshot): Recipe | null {
  const { progress, wallet, kitchen } = snapshot;
  const recipes = RECIPES.filter(({ unlockLevel, cost }) => unlockLevel <= progress.level && cost <= wallet.coins);

  // A counter holds one dish: one more kind than counters and it would wait on the stove.
  const kinds = new Set([...kitchen.counters, ...kitchen.stoves].flatMap(({ recipeKey }) => recipeKey ?? []));
  const isFull = kinds.size >= Math.max(2, kitchen.counters.length);
  const known = recipes.filter(({ key }) => kinds.has(key));
  const menu = isFull && known.length > 0 ? known : recipes;

  return chooseDish(outlookOf(stove, snapshot), menu, missionDishes(snapshot, recipes));
}

function outlookOf(stove: StoveView, { serverNow: nowMs, cafe, dining, kitchen }: GameSnapshot): FoodOutlook {
  const others = kitchen.stoves.filter(({ id }) => id !== stove.id);
  const readyAtMs = (other: StoveView) => Math.max(nowMs, other.readyAt ?? nowMs);
  return {
    nowMs,
    stoves: kitchen.stoves.length,
    flow: customersPerHour({ ...hallCapacityOf(cafe, dining, nowMs), movement: 1, crowd: 1 }),
    roomFactor: roomFactor(cafe),
    supply: [
      ...kitchen.counters.map(({ servings }) => ({ atMs: nowMs, servings })),
      ...others.map((other) => ({ atMs: readyAtMs(other), servings: servingsOn(other) })),
    ],
    otherStovesFreeAtMs: others.map(readyAtMs),
  };
}

const servingsOn = ({ recipeKey }: StoveView) => (recipeKey ? (findRecipe(recipeKey)?.servings ?? 0) : 0);

/** Dishes the missions in progress still need, the quickest first. */
function missionDishes({ progress, kitchen }: GameSnapshot, recipes: readonly Recipe[]): Recipe[] {
  const cooking = kitchen.stoves.flatMap(({ recipeKey }) => recipeKey ?? []);
  const wanted = progress.missions.filter(({ completed }) => !completed).flatMap(({ key, progress: done, target }) => {
    const goal = findMission(key)?.goal;
    if (goal?.type === "cook_recipe") {
      const onStoves = cooking.filter((recipeKey) => recipeKey === goal.recipeKey).length;
      return done + onStoves < target ? recipes.filter((recipe) => recipe.key === goal.recipeKey) : [];
    }
    if (goal?.type === "cook_variety") {
      const isNew = (recipeKey: string) => !progress.servedRecipeKeys.includes(recipeKey);
      const newOnes = new Set(cooking.filter(isNew)).size;
      return done + newOnes < target ? recipes.filter(({ key: k }) => isNew(k) && !cooking.includes(k)) : [];
    }
    return [];
  });
  return wanted.sort((a, b) => a.cookMs - b.cookMs);
}
