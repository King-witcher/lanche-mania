import type { Rotation } from "@/modules/catalog";
import { ensureCanPlace, ensureForSale, ensureFurnitureUnlocked, ensureEventOpen, requireFurniture } from "../domain";
import { loadLayout } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type PlaceItemInput = {
  playerId: string;
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  playerLevel: number;
  now: Date;
};

/** Puts a new item on the grid. Payment is the caller's job (`play`). */
export async function placeItem(deps: CafeDeps, input: PlaceItemInput): Promise<PlacedItemView> {
  const { playerId, furnitureKey, x, y, rotation, playerLevel, now } = input;
  const furniture = requireFurniture(furnitureKey);
  ensureForSale(furniture);
  ensureEventOpen(furniture, now);
  ensureFurnitureUnlocked(furniture, playerLevel);

  const candidate = { furnitureKey, x, y, rotation };
  ensureCanPlace(await loadLayout(deps, playerId), candidate);

  const [placed] = await deps.items.insertMany(playerId, [candidate], now);
  await deps.cafes.touch(playerId, now);
  return toPlacedItemView(placed);
}
