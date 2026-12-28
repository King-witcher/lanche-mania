import { rush } from "../../domain/stove";
import type { RushAmount } from "../../domain/stove-status";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type RushCookingInput = { playerId: string; stoveId: string; amount: RushAmount; now: Date };

/** Returns the premium cost; `play` debits it in the same transaction. */
export async function rushCooking(
  { stoves }: KitchenDeps,
  { playerId, stoveId, amount, now }: RushCookingInput,
): Promise<{ premiumCost: number }> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const result = rush(stove, amount, now);
  await stoves.save(playerId, result.stove, now);
  return { premiumCost: result.premiumCost };
}
