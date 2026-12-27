import { takePotion } from "../../domain/pantry";
import { speedUp } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type ApplyPotionInput = { playerId: string; stoveId: string; potionKey: string; now: Date };

/** Takes time off the dish on a stove, with a potion from the pantry. */
export async function applyPotion(
  { stoves, pantries }: KitchenDeps,
  { playerId, stoveId, potionKey, now }: ApplyPotionInput,
): Promise<void> {
  const [stove, pantry] = await Promise.all([loadStove(stoves, playerId, stoveId), pantries.find(playerId)]);
  const taken = takePotion(pantry, potionKey);
  await Promise.all([
    stoves.save(playerId, speedUp(stove, taken.potion, now), now),
    pantries.save(playerId, taken.pantry, now),
  ]);
}
