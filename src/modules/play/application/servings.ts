import type { CounterView } from "@/modules/kitchen/client";

/** "1 porção", "5 porções". Pure and client-safe (used by notices and the order dialog). */
export function servingsText(count: number): string {
  return `${count} ${count === 1 ? "porção" : "porções"}`;
}

/** All the food the waiters can serve right now. Pure and client-safe too. */
export function servingsOnCounters({ counters }: { counters: readonly CounterView[] }): number {
  return counters.reduce((sum, counter) => sum + counter.servings, 0);
}

/** How many different dishes the customers find to choose from, which is what the rating looks at (GDD §6). */
export function dishesOnCounters({ counters }: { counters: readonly CounterView[] }): number {
  return new Set(counters.flatMap(({ recipeKey, servings }) => (recipeKey && servings > 0 ? [recipeKey] : []))).size;
}
