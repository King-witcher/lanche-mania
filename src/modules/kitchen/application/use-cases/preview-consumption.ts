import { DomainError } from "@/shared/kernel";
import { sellServings, type SoldServings } from "../../domain/seasoning";
import type { KitchenDeps } from "../ports";
import { toKitchenView, type KitchenView } from "../views";

export type ServingConsumption = { counterId: string; count: number };

export type PreviewConsumptionInput = {
  playerId: string;
  consumption: readonly ServingConsumption[];
  now: Date;
};

export type ConsumptionPreview = {
  /** What the servings of each entry of `consumption` were sold for, in the same order. */
  sold: SoldServings[][];
  /** The kitchen without what was eaten. */
  view: KitchenView;
  save(): Promise<void>;
};

/**
 * Takes from the counters what the dining simulation ate. Nothing is written before
 * `save`, which needs the café lock: a visitor only looks. Overdrawing a counter throws.
 */
export async function previewConsumption(
  { stoves, counters }: KitchenDeps,
  { playerId, consumption, now }: PreviewConsumptionInput,
): Promise<ConsumptionPreview> {
  const [stoveList, counterList] = await Promise.all([stoves.listByPlayer(playerId), counters.listByPlayer(playerId)]);
  const after = new Map(counterList.map((counter) => [counter.id, counter]));
  const changed = new Set<string>();
  // The simulation may list a counter more than once.
  const sold = consumption.map(({ counterId, count }) => {
    const before = after.get(counterId);
    if (!before) throw new DomainError("kitchen.counter_not_found", undefined, { counterId });
    const { counter, sales } = sellServings(before, count);
    after.set(counterId, counter);
    changed.add(counterId);
    return sales;
  });

  const left = [...after.values()];
  return {
    sold,
    view: toKitchenView(stoveList, left),
    save: () => counters.save(playerId, left.filter(({ id }) => changed.has(id)), now),
  };
}
