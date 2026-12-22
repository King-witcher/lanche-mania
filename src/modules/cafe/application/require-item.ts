import { DomainError } from "@/shared/kernel";
import type { PlacedItem } from "../domain";
import type { CafeDeps } from "./ports";

export async function requireItem(
  deps: Pick<CafeDeps, "items">,
  playerId: string,
  itemId: string,
): Promise<PlacedItem> {
  const item = await deps.items.findById(playerId, itemId);
  if (!item) throw new DomainError("cafe.item_not_found", undefined, { itemId });
  return item;
}
