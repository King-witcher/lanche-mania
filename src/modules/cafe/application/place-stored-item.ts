import type { Rotation } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { makeWay, type MakeWayInput } from "./make-way";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type PlacedItemView } from "./views";

export type PlaceStoredItemInput = MakeWayInput & {
  playerId: string;
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  now: Date;
};

/** Puts a piece from the chest back in the room. No level check: the player already owns it. */
export async function placeStoredItem(deps: CafeDeps, input: PlaceStoredItemInput): Promise<PlacedItemView> {
  const { playerId, furnitureKey, x, y, rotation, now } = input;
  const candidate = { furnitureKey, x, y, rotation };
  await makeWay(deps, playerId, candidate, input);

  const taken = await deps.stored.takeOne(playerId, furnitureKey);
  if (!taken) throw new DomainError("cafe.not_in_chest", undefined, { furnitureKey });

  const [[placed]] = await Promise.all([deps.items.insertMany(playerId, [candidate], now), deps.cafes.touch(playerId, now)]);
  return toPlacedItemView(placed);
}
