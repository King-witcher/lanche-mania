import { boostSales, type SoldDish } from "../domain/xp-boost";
import type { ProgressionDeps } from "./ports";

export type PreviewXpBoostInput<T extends SoldDish> = { playerId: string; sales: readonly T[] };

export type XpBoostPreview<T extends SoldDish> = { sales: T[]; save(): Promise<void> };

/**
 * The sales with the XP they are worth under the player's boost. A dish covered
 * only in part comes back as two sales. The boost is only used up by `save`, which
 * needs the café lock. Neither of them grants the XP.
 */
export async function previewXpBoost<T extends SoldDish>(
  { boosts }: Pick<ProgressionDeps, "boosts">,
  { playerId, sales }: PreviewXpBoostInput<T>,
): Promise<XpBoostPreview<T>> {
  const unchanged = { sales: [...sales], save: async () => {} };
  if (sales.length === 0) return unchanged;
  const { servingsLeft } = await boosts.find(playerId);
  if (servingsLeft === 0) return unchanged;

  const boosted = boostSales(sales, servingsLeft);
  return { sales: boosted.sales, save: () => boosts.saveLeft(playerId, boosted.servingsLeft) };
}
