import { findRecipe } from "@/modules/catalog";
import { rushCostFor, statusFromTimeline, type StoveStatus } from "../domain/stove-status";
import type { StoveView } from "../application/views";

/**
 * Client-side mirror of the server rules, so countdowns tick without a
 * request. `nowMs` should already be corrected by the server clock offset.
 */
export function stoveStatusAt(stove: StoveView, nowMs: number): StoveStatus {
  return statusFromTimeline(
    { recipeKey: stove.recipeKey, readyAtMs: stove.readyAt, spoilsAtMs: stove.spoilsAt },
    nowMs,
  );
}

export function msUntilReady(stove: StoveView, nowMs: number): number | null {
  return stove.readyAt === null ? null : Math.max(0, stove.readyAt - nowMs);
}

export function msUntilSpoiled(stove: StoveView, nowMs: number): number | null {
  return stove.spoilsAt === null ? null : Math.max(0, stove.spoilsAt - nowMs);
}

/** Cooking progress from 0 to 1; null when the stove is not cooking yet. */
export function cookProgress(stove: StoveView, nowMs: number): number | null {
  if (stove.cookingStartedAt === null || stove.readyAt === null) return null;
  const total = stove.readyAt - stove.cookingStartedAt;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (nowMs - stove.cookingStartedAt) / total));
}

/** Premium cost to rush now, or null when the stove is not cooking. */
export function rushCostAt(stove: StoveView, nowMs: number): number | null {
  if (stoveStatusAt(stove, nowMs) !== "cooking" || stove.readyAt === null) return null;
  return rushCostFor(stove.readyAt, nowMs);
}

/** Label of the next prep step to click, e.g. "Moer os grãos". */
export function currentPrepStep(
  stove: StoveView,
): { label: string; number: number; total: number } | null {
  const recipe = stove.recipeKey ? findRecipe(stove.recipeKey) : undefined;
  if (!recipe || stove.readyAt !== null) return null;
  const label = recipe.prepSteps[stove.prepStepsDone];
  if (label === undefined) return null;
  return { label, number: stove.prepStepsDone + 1, total: recipe.prepSteps.length };
}
