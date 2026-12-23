import { hasCounterFor, msUntilReady, stoveStatusAt, type KitchenView } from "@/modules/kitchen/client";

/** When the kitchen next needs the player: a dish to move from the stove to a counter. */
export type NextServing =
  | { kind: "now" }
  | { kind: "in"; ms: number }
  /** A dish is ready, but every counter holds another one. */
  | { kind: "no_counter" }
  | { kind: "nothing_cooking" };

export function nextServing({ stoves, counters }: KitchenView, nowMs: number): NextServing {
  const ready = stoves.filter((stove) => stoveStatusAt(stove, nowMs) === "ready");
  if (ready.some((stove) => hasCounterFor(counters, stove.recipeKey!))) return { kind: "now" };

  const waits = stoves.filter((stove) => stoveStatusAt(stove, nowMs) === "cooking").map((stove) => msUntilReady(stove, nowMs) ?? 0);
  if (waits.length > 0) return { kind: "in", ms: Math.min(...waits) };
  return { kind: ready.length > 0 ? "no_counter" : "nothing_cooking" };
}
