import { rush } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type RushCookingInput = { playerId: string; stoveId: string; now: Date };

/** Returns the premium cost; `play` debits it in the same transaction. */
export async function rushCooking(
  { stoves }: KitchenDeps,
  { playerId, stoveId, now }: RushCookingInput,
): Promise<{ premiumCost: number }> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const result = rush(stove, now);
  await stoves.save(playerId, result.stove, now);
  return { premiumCost: result.premiumCost };
}
