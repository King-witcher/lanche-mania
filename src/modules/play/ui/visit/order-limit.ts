import { neighborOrderLimit } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { refillText } from "./refill-text";

export type OrderBlock = "appetite" | "empty" | "coins" | null;

/**
 * Why a serving cannot be ordered (first reason wins), or null when it can.
 * Only for display: the server checks everything again.
 */
export function orderBlock(counter: CounterView, snapshot: Pick<VisitSnapshot, "allowance" | "visitor">): OrderBlock {
  if (snapshot.allowance.appetiteLeft <= 0) return "appetite";
  if (neighborOrderLimit(counter.servings) <= 0) return "empty";
  if (snapshot.visitor.wallet.coins < counter.pricePerServing) return "coins";
  return null;
}

export function blockText(block: NonNullable<OrderBlock>, { allowance }: Pick<VisitSnapshot, "allowance">, nowMs: number): string {
  switch (block) {
    case "appetite":
      return `Barriga cheia! Seu apetite volta ${refillText(allowance.appetiteRefillAt, nowMs)}.`;
    case "empty":
      return "Sobrou pouca comida: deixe o resto para os clientes do vizinho.";
    case "coins":
      return "Você não tem moedas para uma porção.";
  }
}

/** The menu of the café: each dish once, from the counter that has the most of it. */
export function menuOf(counters: readonly CounterView[]): CounterView[] {
  const best = new Map<string, CounterView>();
  for (const counter of counters) {
    if (!counter.recipeKey || counter.servings <= 0) continue;
    const known = best.get(counter.recipeKey);
    if (!known || counter.servings > known.servings) best.set(counter.recipeKey, counter);
  }
  return [...best.values()];
}
