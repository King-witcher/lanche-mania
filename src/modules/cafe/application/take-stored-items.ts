import { DomainError } from "@/shared/kernel";
import { ensureMayLeaveForGood } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

/** `inChest` is how many the player saw there: a repeated request finds another number and takes nothing. */
export type TakeStoredItemsInput = { playerId: string; furnitureKey: string; count: number; inChest: number; now: Date };

/** Takes equal pieces out of the chest for good. The refund belongs to `play`. */
export async function takeStoredItems(deps: CafeDeps, input: TakeStoredItemsInput): Promise<void> {
  const { playerId, furnitureKey, count, inChest, now } = input;
  ensureMayLeaveForGood(furnitureKey);
  await requireCafe(deps, playerId);
  const taken = await deps.stored.takeMany(playerId, furnitureKey, { count, inChest });
  if (!taken) throw new DomainError("cafe.chest_changed", undefined, { furnitureKey });
  await deps.cafes.touch(playerId, now);
}
