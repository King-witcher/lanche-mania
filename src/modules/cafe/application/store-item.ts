import type { CafeDeps } from "./ports";
import { takeFromRoom, type TakeFromRoomInput } from "./take-from-room";
import type { PlacedItemView } from "./views";

export type StoreItemInput = TakeFromRoomInput;

/** Moves an item from the room to the chest. */
export async function storeItem(deps: CafeDeps, input: StoreItemInput): Promise<PlacedItemView> {
  const item = await takeFromRoom(deps, input);
  await deps.stored.addOne(input.playerId, item.furnitureKey);
  return item;
}
