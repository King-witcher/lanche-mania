import type { Price } from "@/modules/catalog";
import { nextExpansion } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

export type ExpandCafeInput = { playerId: string; playerLevel: number; now: Date };

/** `price` is returned so `play` can debit it in the same transaction. */
export type ExpandCafeResult = { newTier: number; newSize: number; price: Price };

export async function expandCafe(deps: CafeDeps, input: ExpandCafeInput): Promise<ExpandCafeResult> {
  const { playerId, playerLevel, now } = input;
  const cafe = await requireCafe(deps, playerId);
  const next = nextExpansion(cafe.expansionTier, playerLevel);

  // Furniture keeps its coordinates: the grid only grows to the right/bottom.
  await deps.cafes.updateTier(playerId, next.tier, now);
  return { newTier: next.tier, newSize: next.size, price: next.price };
}
