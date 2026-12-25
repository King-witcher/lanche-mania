import type { Counter } from "../../domain/counter";
import { sellServings, type SoldServings } from "../../domain/seasoning";
import { loadCounter } from "../load";
import type { KitchenDeps } from "../ports";

export type ServingConsumption = { counterId: string; count: number };

export type ConsumeServingsInput = {
  playerId: string;
  consumption: readonly ServingConsumption[];
  now: Date;
};

/** Applies what the dining simulation ate, and tells what the servings of each entry were sold for, in the same order. Overdrawing a counter throws. */
export async function consumeServings(
  { counters }: KitchenDeps,
  { playerId, consumption, now }: ConsumeServingsInput,
): Promise<SoldServings[][]> {
  // The simulation may list a counter more than once; apply in memory first.
  const changed = new Map<string, Counter>();
  const sold: SoldServings[][] = [];
  for (const { counterId, count } of consumption) {
    const { counter, sales } = sellServings(changed.get(counterId) ?? (await loadCounter(counters, playerId, counterId)), count);
    changed.set(counterId, counter);
    sold.push(sales);
  }
  await Promise.all([...changed.values()].map((counter) => counters.save(playerId, counter, now)));
  return sold;
}
