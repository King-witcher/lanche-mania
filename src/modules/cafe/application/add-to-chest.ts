import { requireFurniture } from "../domain";
import type { CafeDeps } from "./ports";

export type AddToChestInput = { playerId: string; furnitureKey: string; now: Date };

/** Puts in the chest a piece that did not come from the room, like a present. Any level may have it. */
export async function addToChest(deps: CafeDeps, { playerId, furnitureKey, now }: AddToChestInput): Promise<void> {
  requireFurniture(furnitureKey);
  await deps.stored.addOne(playerId, furnitureKey);
  await deps.cafes.touch(playerId, now);
}
