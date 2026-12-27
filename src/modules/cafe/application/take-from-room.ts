import { ensureNotLastAppliance } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type TakeFromRoomInput = { playerId: string; itemId: string; now: Date };

/** Takes an item off the grid, to the chest or for good, and returns it; the last stove and the last counter must stay. */
export async function takeFromRoom(deps: CafeDeps, { playerId, itemId, now }: TakeFromRoomInput): Promise<PlacedItemView> {
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  ensureNotLastAppliance(await deps.items.listByPlayer(playerId), item);

  await Promise.all([deps.items.delete(playerId, item.id), deps.cafes.touch(playerId, now)]);
  return toPlacedItemView(item);
}
