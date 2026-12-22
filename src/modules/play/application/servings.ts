import type { CounterView } from "@/modules/kitchen/client";

/** "1 porção", "5 porções". Pure and client-safe (used by notices and the order dialog). */
export function servingsText(count: number): string {
  return `${count} ${count === 1 ? "porção" : "porções"}`;
}

/** All the food the waiters can serve right now. Pure and client-safe too. */
export function servingsOnCounters({ counters }: { counters: readonly CounterView[] }): number {
  return counters.reduce((sum, counter) => sum + counter.servings, 0);
}
