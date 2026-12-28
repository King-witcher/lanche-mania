import { recipeAtStove, type Potion, type Recipe, type RecipeKey, type StoveLevel } from "@/modules/catalog";
import { addMs, ensure, HOUR } from "@/shared/kernel";
import type { Dish } from "./dish";
import { ensureInSeason, requireRecipe } from "./recipe";
import { isDiscardable, potionSavingFor, rushCostFor, statusFromTimeline, type RushAmount, type StoveStatus } from "./stove-status";

export type Stove = {
  id: string;
  recipeKey: RecipeKey | null;
  cookingStartedAt: Date | null;
  readyAt: Date | null;
  spoilsAt: Date | null;
  /** The potion already used on this batch: there is only one per batch. */
  potionKey: string | null;
};

export function emptyStove(id: string): Stove {
  return {
    id,
    recipeKey: null,
    cookingStartedAt: null,
    readyAt: null,
    spoilsAt: null,
    potionKey: null,
  };
}

export function stoveStatus(stove: Stove, now: Date): StoveStatus {
  return statusFromTimeline(
    {
      recipeKey: stove.recipeKey,
      readyAtMs: stove.readyAt?.getTime() ?? null,
      spoilsAtMs: stove.spoilsAt?.getTime() ?? null,
    },
    now.getTime(),
  );
}

function ensureStatus(stove: Stove, now: Date, expected: StoveStatus, code: string): void {
  ensure(stoveStatus(stove, now) === expected, code, { stoveId: stove.id });
}

/** Recipe on a stove known to be busy (the status check already ran). */
function recipeOn(stove: Stove): Recipe {
  ensure(stove.recipeKey !== null, "kitchen.stove_empty", { stoveId: stove.id });
  return requireRecipe(stove.recipeKey);
}

/** Puts a dish on the fire: it cooks from this moment on. */
export function chooseRecipe(
  stove: Stove,
  recipeKey: RecipeKey,
  { playerLevel, stoveLevel }: { playerLevel: number; stoveLevel: StoveLevel },
  now: Date,
): Stove {
  ensureStatus(stove, now, "empty", "kitchen.stove_busy");
  const recipe = requireRecipe(recipeKey);
  ensure(playerLevel >= recipe.unlockLevel, "kitchen.recipe_locked", {
    recipeKey,
    unlockLevel: recipe.unlockLevel,
  });
  ensureInSeason(recipe, now);
  const { cookMs, freshMs } = recipeAtStove(recipe, stoveLevel);
  const readyAt = addMs(now, cookMs);
  return { ...emptyStove(stove.id), recipeKey, cookingStartedAt: now, readyAt, spoilsAt: addMs(readyAt, freshMs) };
}

export function rushCost(stove: Stove, now: Date): number {
  ensureStatus(stove, now, "cooking", "kitchen.not_cooking");
  return rushCostFor(stove.readyAt?.getTime() ?? now.getTime(), now.getTime());
}

type Rush = { amount: RushAmount; level: StoveLevel };

export function rush(stove: Stove, { amount, level }: Rush, now: Date): { stove: Stove; premiumCost: number } {
  const premiumCost = rushCost(stove, now);
  // In the last hour, taking one off is the same as finishing, for the same price.
  if (amount === "hour" && premiumCost > 1) return { stove: anHourLater(stove), premiumCost: 1 };
  const recipe = recipeAtStove(recipeOn(stove), level);
  return {
    stove: { ...stove, readyAt: now, spoilsAt: addMs(now, recipe.freshMs) },
    premiumCost,
  };
}

/** As if the dish had been on the fire for one more hour: it stays fresh for as long as always once ready. */
function anHourLater(stove: Stove): Stove {
  const earlier = (date: Date | null) => date && addMs(date, -HOUR);
  return {
    ...stove,
    cookingStartedAt: earlier(stove.cookingStartedAt),
    readyAt: earlier(stove.readyAt),
    spoilsAt: earlier(stove.spoilsAt),
  };
}

/** The time saved goes to the ready dish, as in an improved stove: it spoils when it always would. */
export function speedUp(stove: Stove, potion: Potion, now: Date): Stove {
  ensureStatus(stove, now, "cooking", "kitchen.not_cooking");
  ensure(stove.potionKey === null, "kitchen.potion_already_used", { stoveId: stove.id });
  const startedAtMs = stove.cookingStartedAt?.getTime() ?? now.getTime();
  const readyAtMs = stove.readyAt?.getTime() ?? now.getTime();
  const saved = potionSavingFor({ startedAtMs, readyAtMs }, potion.savesMs, now.getTime());
  return { ...stove, readyAt: new Date(readyAtMs - saved), potionKey: potion.key };
}

export function collect(stove: Stove, level: StoveLevel, now: Date): { stove: Stove; dish: Dish } {
  ensureStatus(stove, now, "ready", "kitchen.not_ready");
  const recipe = recipeAtStove(recipeOn(stove), level);
  return {
    stove: emptyStove(stove.id),
    dish: {
      recipeKey: recipe.key,
      servings: recipe.servings,
      pricePerServing: recipe.pricePerServing,
    },
  };
}

/** Throws away a spoiled dish. The recipe cost is not refunded. */
export function clean(stove: Stove, now: Date): Stove {
  ensureStatus(stove, now, "spoiled", "kitchen.not_spoiled");
  return emptyStove(stove.id);
}

/** Gives up on a dish that is cooking or ready. Nothing is refunded. */
export function discard(stove: Stove, now: Date): Stove {
  ensure(isDiscardable(stoveStatus(stove, now)), "kitchen.nothing_to_discard", { stoveId: stove.id });
  return emptyStove(stove.id);
}

export function isStoveEmpty(stove: Stove): boolean {
  return stove.recipeKey === null;
}
