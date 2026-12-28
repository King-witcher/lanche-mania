import { POTION_MAX_SHARE } from "@/modules/catalog";
import { HOUR } from "@/shared/kernel";

export type StoveStatus = "empty" | "cooking" | "ready";

/** The minimal timeline needed to tell a stove's status, in ms epoch. */
export type StoveTimeline = {
  recipeKey: string | null;
  readyAtMs: number | null;
};

/**
 * Status is derived from timestamps instead of stored, so no server loop is
 * needed: the same instant always yields the same status, on server and
 * client alike. A ready dish waits for as long as the player wants.
 */
export function statusFromTimeline(timeline: StoveTimeline, nowMs: number): StoveStatus {
  if (timeline.recipeKey === null || timeline.readyAtMs === null) return "empty";
  return nowMs < timeline.readyAtMs ? "cooking" : "ready";
}

/** How much of the wait the Diamonds take: one whole hour, or all of it. */
export type RushAmount = "hour" | "all";

/** Premium cost to finish cooking now: one per started hour left, at least 1. */
export function rushCostFor(readyAtMs: number, nowMs: number): number {
  return Math.max(1, Math.ceil(Math.max(0, readyAtMs - nowMs) / HOUR));
}

/**
 * What a potion takes off a dish cooking now: its own time, up to a share of the
 * whole cooking and never more than what is left. Only one per batch, so the
 * dish still has its original times when this is asked.
 */
export function potionSavingFor(cooking: { startedAtMs: number; readyAtMs: number }, savesMs: number, nowMs: number): number {
  const limit = Math.floor((cooking.readyAtMs - cooking.startedAtMs) * POTION_MAX_SHARE);
  return Math.max(0, Math.min(savesMs, limit, cooking.readyAtMs - nowMs));
}
