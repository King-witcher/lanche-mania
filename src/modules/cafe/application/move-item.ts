import type { Rotation } from "@/modules/catalog";
import { ensureCanPlace } from "../domain";
import { loadLayout } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type MoveItemInput = {
  playerId: string;
  itemId: string;
  x: number;
  y: number;
  rotation: Rotation;
  now: Date;
};

/** Moves and/or rotates an item already on the grid. */
export async function moveItem(deps: CafeDeps, input: MoveItemInput): Promise<PlacedItemView> {
  const { playerId, itemId, x, y, rotation, now } = input;
  const layout = await loadLayout(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);

  const moved = { ...item, x, y, rotation };
  ensureCanPlace(layout, moved, item.id);

  await Promise.all([deps.items.update(playerId, moved), deps.cafes.touch(playerId, now)]);
  return toPlacedItemView(moved);
}
