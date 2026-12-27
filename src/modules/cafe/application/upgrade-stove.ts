import type { Price } from "@/modules/catalog";
import { requireFurniture, requireStoveUpgrade } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type UpgradeStoveInput = { playerId: string; itemId: string; toLevel: number; playerLevel: number; now: Date };
export type UpgradeStoveResult = { item: PlacedItemView; price: Price };

/**
 * Turns a placed stove into its next level, in the same spot and with the same
 * id, so whatever is cooking on it stays there. The caller (`play`) charges the price.
 */
export async function upgradeStove(deps: CafeDeps, input: UpgradeStoveInput): Promise<UpgradeStoveResult> {
  const { playerId, itemId, toLevel, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  const { to, price } = requireStoveUpgrade(requireFurniture(item.furnitureKey), toLevel, playerLevel);

  const upgraded = { ...item, furnitureKey: to.key };
  await Promise.all([deps.items.update(playerId, upgraded), deps.cafes.touch(playerId, now)]);
  return { item: toPlacedItemView(upgraded), price };
}
