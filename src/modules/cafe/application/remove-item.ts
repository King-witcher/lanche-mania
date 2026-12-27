import { ensureMayLeaveForGood } from "../domain";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";
import { takeFromRoom, type TakeFromRoomInput } from "./take-from-room";
import type { PlacedItemView } from "./views";

export type RemoveItemInput = TakeFromRoomInput;

/**
 * Takes an item of the room away for good and returns what was removed. The
 * refund and the "stove/counter must be empty" check belong to `play`.
 */
export async function removeItem(deps: CafeDeps, input: RemoveItemInput): Promise<PlacedItemView> {
  const { furnitureKey } = await requireItem(deps, input.playerId, input.itemId);
  ensureMayLeaveForGood(furnitureKey);
  return takeFromRoom(deps, input);
}
