import { hasCounterFor, stoveStatusAt, type KitchenView } from "@/modules/kitchen/client";

/** When the kitchen next needs the player: a dish to move from the stove to a counter. */
export type NextServing =
  | { kind: "now" }
  | { kind: "at"; at: number }
  /** A dish is ready, but every counter holds another one. */
  | { kind: "no_counter" }
  | { kind: "nothing_cooking" };

export function nextServing({ stoves, counters }: KitchenView, nowMs: number): NextServing {
  const ready = stoves.filter((stove) => stoveStatusAt(stove, nowMs) === "ready");
  if (ready.some((stove) => hasCounterFor(counters, stove.recipeKey!))) return { kind: "now" };

  const cooking = stoves.flatMap((stove) => (stoveStatusAt(stove, nowMs) === "cooking" && stove.readyAt !== null ? [stove.readyAt] : []));
  if (cooking.length > 0) return { kind: "at", at: Math.min(...cooking) };
  return { kind: ready.length > 0 ? "no_counter" : "nothing_cooking" };
}
