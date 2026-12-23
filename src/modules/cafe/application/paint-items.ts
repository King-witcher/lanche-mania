import { ensureSamePiece, requireFurniture } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";

export type PaintItemsInput = { playerId: string; itemIds: readonly string[]; toKey: string; now: Date };

/** Gives placed pieces another of the colors they come in. They keep their id and their spot. */
export async function paintItems(deps: CafeDeps, { playerId, itemIds, toKey, now }: PaintItemsInput): Promise<void> {
  await requireCafe(deps, playerId);
  const painted = requireFurniture(toKey);
  for (const itemId of itemIds) {
    const item = await requireItem(deps, playerId, itemId);
    ensureSamePiece(requireFurniture(item.furnitureKey), painted);
  }
  await deps.items.changeFurniture(playerId, itemIds, painted.key);
  await deps.cafes.touch(playerId, now);
}
