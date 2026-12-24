import type { StoveLevel } from "@/modules/catalog";
import { rush } from "../../domain/stove";
import type { RushAmount } from "../../domain/stove-status";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type RushCookingInput = { playerId: string; stoveId: string; stoveLevel: StoveLevel; amount: RushAmount; now: Date };

/** Returns the premium cost; `play` debits it in the same transaction. */
export async function rushCooking(
  { stoves }: KitchenDeps,
  { playerId, stoveId, stoveLevel, amount, now }: RushCookingInput,
): Promise<{ premiumCost: number }> {
  const stove = await loadStove(stoves, playerId, stoveId);
  const result = rush(stove, { amount, level: stoveLevel }, now);
  await stoves.save(playerId, result.stove, now);
  return { premiumCost: result.premiumCost };
}
