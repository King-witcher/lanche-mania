import type { Price } from "@/modules/catalog";
import { requireFurniture, requireStoveSwap } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type SwapStoveInput = { playerId: string; itemId: string; toKey: string; playerLevel: number; now: Date };
export type SwapStoveResult = { item: PlacedItemView; price: Price };

/**
 * Turns a placed plain stove into another model, in the same spot and with the same
 * id, so whatever is cooking on it stays there. The caller (`play`) charges the price.
 */
export async function swapStove(deps: CafeDeps, input: SwapStoveInput): Promise<SwapStoveResult> {
  const { playerId, itemId, toKey, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  const { to, price } = requireStoveSwap(requireFurniture(item.furnitureKey), toKey, playerLevel);

  const swapped = { ...item, furnitureKey: to.key };
  await deps.items.update(playerId, swapped);
  await deps.cafes.touch(playerId, now);
  return { item: toPlacedItemView(swapped), price };
}
