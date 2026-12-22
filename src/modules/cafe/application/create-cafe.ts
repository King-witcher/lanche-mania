import { STARTING_STATE } from "@/modules/catalog";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type CreateCafeInput = { playerId: string; now: Date };

/**
 * `created: false` means the café already existed and nothing changed.
 * On creation, `items` lets `play` register the starting stoves/counters
 * in the kitchen module.
 */
export type CreateCafeResult = { created: boolean; items: PlacedItemView[] };

export async function createCafe(deps: CafeDeps, input: CreateCafeInput): Promise<CreateCafeResult> {
  const { playerId, now } = input;
  const { floorKey, wallKey, doorKey } = STARTING_STATE;
  const created = await deps.cafes.insertIfMissing(
    { playerId, expansionTier: 0, floorKey, wallKey, doorKey },
    now,
  );
  if (!created) {
    return { created: false, items: (await deps.items.listByPlayer(playerId)).map(toPlacedItemView) };
  }

  const startingItems = STARTING_STATE.furniture.map(({ key, x, y, rotation }) => ({
    furnitureKey: key,
    x,
    y,
    rotation,
  }));
  const placed = await deps.items.insertMany(playerId, startingItems, now);
  await deps.surfaces.add(playerId, [floorKey, wallKey, doorKey], now);

  return { created: true, items: placed.map(toPlacedItemView) };
}
