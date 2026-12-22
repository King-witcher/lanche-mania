import { discard } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type DiscardDishInput = { playerId: string; stoveId: string; now: Date };

export async function discardDish(
  { stoves }: KitchenDeps,
  { playerId, stoveId, now }: DiscardDishInput,
): Promise<void> {
  const stove = await loadStove(stoves, playerId, stoveId);
  await stoves.save(playerId, discard(stove, now), now);
}
