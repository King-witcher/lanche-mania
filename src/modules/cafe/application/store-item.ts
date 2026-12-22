import type { CafeDeps } from "./ports";
import { removeItem, type RemoveItemInput } from "./remove-item";
import type { PlacedItemView } from "./views";

export type StoreItemInput = RemoveItemInput;

/** Moves an item from the room to the chest. Same rules as `removeItem`. */
export async function storeItem(deps: CafeDeps, input: StoreItemInput): Promise<PlacedItemView> {
  const item = await removeItem(deps, input);
  await deps.stored.addOne(input.playerId, item.furnitureKey);
  return item;
}
