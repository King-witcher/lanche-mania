import { neighborOrderLimit } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import type { NeighborAllowanceView } from "../../application/visit-snapshot";

export type OrderBlock = "closed" | "appetite" | "empty" | "coins" | null;

/**
 * Display-only preview of how many servings the order dialog offers; the
 * server re-checks everything. Bounded by appetite, half of the counter
 * (GDD §12) and the visitor's coins.
 */
export function maxOrderable(counter: CounterView, allowance: NeighborAllowanceView, coins: number): number {
  const share = neighborOrderLimit(counter.servings);
  const affordable = counter.pricePerServing > 0 ? Math.floor(coins / counter.pricePerServing) : share;
  return Math.max(0, Math.min(allowance.appetiteLeft, share, affordable));
}

/** Why nothing can be ordered (first reason wins), or null when something can. */
export function orderBlock(counter: CounterView, allowance: NeighborAllowanceView, coins: number, isOpen: boolean): OrderBlock {
  if (!isOpen) return "closed";
  if (allowance.appetiteLeft <= 0) return "appetite";
  if (neighborOrderLimit(counter.servings) <= 0) return "empty";
  if (maxOrderable(counter, allowance, coins) <= 0) return "coins";
  return null;
}
