import { boostSales, type SoldDish } from "../domain/xp-boost";
import type { ProgressionDeps } from "./ports";

export type SpendXpBoostInput<T extends SoldDish> = { playerId: string; sales: readonly T[] };

/**
 * The sales with the XP they are worth under the player's boost, which they use
 * up. A dish covered only in part comes back as two sales. It does NOT grant
 * the XP. Needs the café lock.
 */
export async function spendXpBoost<T extends SoldDish>(
  { progress }: ProgressionDeps,
  { playerId, sales }: SpendXpBoostInput<T>,
): Promise<T[]> {
  if (sales.length === 0) return [];
  const { servingsLeft } = await progress.findXpBoost(playerId);
  if (servingsLeft === 0) return [...sales];

  const boosted = boostSales(sales, servingsLeft);
  await progress.saveXpBoostLeft(playerId, boosted.servingsLeft);
  return boosted.sales;
}
