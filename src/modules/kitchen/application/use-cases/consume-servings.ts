import { takeServings, type Counter } from "../../domain/counter";
import { loadCounter } from "../load";
import type { KitchenDeps } from "../ports";

export type ServingConsumption = { counterId: string; count: number };

export type ConsumeServingsInput = {
  playerId: string;
  consumption: ServingConsumption[];
  now: Date;
};

/** Applies what the dining simulation ate. Overdrawing a counter throws. */
export async function consumeServings(
  { counters }: KitchenDeps,
  { playerId, consumption, now }: ConsumeServingsInput,
): Promise<void> {
  // The simulation may list a counter more than once; apply in memory first.
  const changed = new Map<string, Counter>();
  for (const { counterId, count } of consumption) {
    if (count === 0) continue;
    const counter = changed.get(counterId) ?? (await loadCounter(counters, playerId, counterId));
    changed.set(counterId, takeServings(counter, count));
  }
  await Promise.all([...changed.values()].map((counter) => counters.save(playerId, counter, now)));
}
