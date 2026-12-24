import type { Price } from "@/modules/catalog";
import { requireFurniture, requireSwap, type SwapRequest } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type SwapApplianceInput = SwapRequest & { playerId: string; itemId: string; playerLevel: number; now: Date };
/** `price` is below 0 when the new piece costs less than the old one gives back. */
export type SwapApplianceResult = { item: PlacedItemView; price: Price };

/**
 * Turns a placed plain stove or counter into another model, in the same spot and with the
 * same id, so the food on it stays there. The caller (`play`) charges the price.
 */
export async function swapAppliance(deps: CafeDeps, input: SwapApplianceInput): Promise<SwapApplianceResult> {
  const { playerId, itemId, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  const { to, price } = requireSwap(requireFurniture(item.furnitureKey), input, playerLevel);

  const swapped = { ...item, furnitureKey: to.key };
  await deps.items.update(playerId, swapped);
  await deps.cafes.touch(playerId, now);
  return { item: toPlacedItemView(swapped), price };
}
