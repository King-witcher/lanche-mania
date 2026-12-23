import { potionSavingFor, rushCostFor, statusFromTimeline, type StoveStatus } from "../domain/stove-status";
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

/** Cooking progress from 0 to 1; null when the stove is empty. */
export function cookProgress(stove: StoveView, nowMs: number): number | null {
  if (stove.cookingStartedAt === null || stove.readyAt === null) return null;
  const total = stove.readyAt - stove.cookingStartedAt;
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, (nowMs - stove.cookingStartedAt) / total));
}

/** Time a potion would take off now; 0 when the stove is not cooking or this batch already had one. */
export function potionSavingAt(stove: StoveView, savesMs: number, nowMs: number): number {
  if (stoveStatusAt(stove, nowMs) !== "cooking" || stove.potionKey !== null) return 0;
  if (stove.cookingStartedAt === null || stove.readyAt === null) return 0;
  return potionSavingFor({ startedAtMs: stove.cookingStartedAt, readyAtMs: stove.readyAt }, savesMs, nowMs);
}

/** Premium cost to rush now, or null when the stove is not cooking. */
export function rushCostAt(stove: StoveView, nowMs: number): number | null {
  if (stoveStatusAt(stove, nowMs) !== "cooking" || stove.readyAt === null) return null;
  return rushCostFor(stove.readyAt, nowMs);
}
