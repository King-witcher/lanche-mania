import type { Rotation } from "@/modules/catalog";
import { ensureForSale, ensureFurnitureUnlocked, ensureEventOpen, requireFurniture } from "../domain";
import { makeWay, type MakeWayInput } from "./make-way";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type PlaceItemInput = MakeWayInput & {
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
  await makeWay(deps, playerId, candidate, input);

  const [[placed]] = await Promise.all([deps.items.insertMany(playerId, [candidate], now), deps.cafes.touch(playerId, now)]);
  return toPlacedItemView(placed);
}
