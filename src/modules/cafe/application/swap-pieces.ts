import type { Price } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { requireFurniture, requireSwap, type SwapRequest } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { requireItem } from "./require-item";

export type SwapPiecesInput = SwapRequest & {
  playerId: string;
  itemId: string;
  /** 1 for that piece alone; more, for all the equal ones in the room. It is how many the player saw. */
  quantity: number;
  playerLevel: number;
  now: Date;
};
/** `price` is for all of them, and below 0 when the new ones cost less than the old ones give back. */
export type SwapPiecesResult = { price: Price };

/**
 * Turns placed pieces into another model, each in the same spot and with the same
 * id, so the food on a counter or on a stove stays there. The caller (`play`) charges the price.
 */
export async function swapPieces(deps: CafeDeps, input: SwapPiecesInput): Promise<SwapPiecesResult> {
  const { playerId, itemId, quantity, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const item = await requireItem(deps, playerId, itemId);
  const { to, price } = requireSwap(requireFurniture(item.furnitureKey), input, playerLevel);

  const equal = (await deps.items.listByPlayer(playerId)).filter(({ furnitureKey }) => furnitureKey === item.furnitureKey);
  const swapped = quantity === 1 ? [item] : equal;
  // More or fewer than the player agreed to pay for: the room changed on another screen.
  if (swapped.length !== quantity) throw new DomainError("cafe.not_swappable", undefined, { itemId, quantity });

  await Promise.all([deps.items.changeFurniture(playerId, swapped.map(({ id }) => id), to.key), deps.cafes.touch(playerId, now)]);
  return { price: { ...price, amount: price.amount * quantity } };
}
