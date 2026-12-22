import { HOUR } from "@/shared/kernel";

export type StoveStatus = "empty" | "preparing" | "cooking" | "ready" | "spoiled";

/** The minimal timeline needed to tell a stove's status, in ms epoch. */
export type StoveTimeline = {
  recipeKey: string | null;
  readyAtMs: number | null;
  spoilsAtMs: number | null;
};

/**
 * Status is derived from timestamps instead of stored, so no server loop is
 * needed: the same instant always yields the same status, on server and
 * client alike.
 */
export function statusFromTimeline(timeline: StoveTimeline, nowMs: number): StoveStatus {
  if (timeline.recipeKey === null) return "empty";
  if (timeline.readyAtMs === null || timeline.spoilsAtMs === null) return "preparing";
  if (nowMs < timeline.readyAtMs) return "cooking";
  if (nowMs < timeline.spoilsAtMs) return "ready";
  return "spoiled";
}

/** Premium cost to finish cooking now: one per started hour left, at least 1. */
export function rushCostFor(readyAtMs: number, nowMs: number): number {
  return Math.max(1, Math.ceil(Math.max(0, readyAtMs - nowMs) / HOUR));
}

/** Food the player may throw away; a spoiled dish is cleaned instead. */
export function isDiscardable(status: StoveStatus): boolean {
  return status === "cooking" || status === "ready";
}
