import { recipeAtStove, type Recipe, type RecipeKey, type StoveLevel } from "@/modules/catalog";
import { addMs, ensure } from "@/shared/kernel";
import type { Dish } from "./dish";
import { requireRecipe } from "./recipe";
import { isDiscardable, rushCostFor, statusFromTimeline, type StoveStatus } from "./stove-status";

export type Stove = {
  id: string;
  recipeKey: RecipeKey | null;
  prepStepsDone: number;
  cookingStartedAt: Date | null;
  readyAt: Date | null;
  spoilsAt: Date | null;
};

export function emptyStove(id: string): Stove {
  return {
    id,
    recipeKey: null,
    prepStepsDone: 0,
    cookingStartedAt: null,
    readyAt: null,
    spoilsAt: null,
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

export function chooseRecipe(
  stove: Stove,
  recipeKey: RecipeKey,
  playerLevel: number,
  now: Date,
): Stove {
  ensureStatus(stove, now, "empty", "kitchen.stove_busy");
  const recipe = requireRecipe(recipeKey);
  ensure(playerLevel >= recipe.unlockLevel, "kitchen.recipe_locked", {
    recipeKey,
    unlockLevel: recipe.unlockLevel,
  });
  return { ...emptyStove(stove.id), recipeKey };
}

export function completePrepStep(
  stove: Stove,
  level: StoveLevel,
  now: Date,
): { stove: Stove; cookingStarted: boolean } {
  ensureStatus(stove, now, "preparing", "kitchen.not_preparing");
  const recipe = recipeAtStove(recipeOn(stove), level);
  const prepStepsDone = stove.prepStepsDone + 1;
  if (prepStepsDone < recipe.prepSteps.length) {
    return { stove: { ...stove, prepStepsDone }, cookingStarted: false };
  }
  const readyAt = addMs(now, recipe.cookMs);
  return {
    stove: {
      ...stove,
      prepStepsDone,
      cookingStartedAt: now,
      readyAt,
      spoilsAt: addMs(readyAt, recipe.freshMs),
    },
    cookingStarted: true,
  };
}

export function rushCost(stove: Stove, now: Date): number {
  ensureStatus(stove, now, "cooking", "kitchen.not_cooking");
  return rushCostFor(stove.readyAt?.getTime() ?? now.getTime(), now.getTime());
}

export function rush(stove: Stove, level: StoveLevel, now: Date): { stove: Stove; premiumCost: number } {
  const premiumCost = rushCost(stove, now);
  const recipe = recipeAtStove(recipeOn(stove), level);
  return {
    stove: { ...stove, readyAt: now, spoilsAt: addMs(now, recipe.freshMs) },
    premiumCost,
  };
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
