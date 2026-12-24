import type { Price } from "@/modules/catalog";
import { nextExpansion } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

export type ExpandCafeInput = { playerId: string; playerLevel: number; now: Date };

/** `prices` are returned so `play` can debit them in the same transaction. */
export type ExpandCafeResult = { newTier: number; prices: readonly Price[] };

export async function expandCafe(deps: CafeDeps, input: ExpandCafeInput): Promise<ExpandCafeResult> {
  const { playerId, playerLevel, now } = input;
  const cafe = await requireCafe(deps, playerId);
  const next = nextExpansion(cafe.expansionTier, playerLevel);

  // Furniture keeps its coordinates: the grid only grows to the right/bottom.
  await deps.cafes.updateTier(playerId, next.tier, now);
  return { newTier: next.tier, prices: next.prices };
}
