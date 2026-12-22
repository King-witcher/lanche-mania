import { ensureNotLastAppliance } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type RemoveItemInput = { playerId: string; itemId: string; now: Date };

/**
 * Takes an item off the grid and returns what was removed; the last stove
 * and the last counter must stay. The refund and
 * the "stove/counter must be empty" check belong to `play`.
 */
export async function removeItem(deps: CafeDeps, input: RemoveItemInput): Promise<PlacedItemView> {
  const { playerId, itemId, now } = input;
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  ensureNotLastAppliance(await deps.items.listByPlayer(playerId), item);

  await deps.items.delete(playerId, item.id);
  await deps.cafes.touch(playerId, now);
  return toPlacedItemView(item);
}
