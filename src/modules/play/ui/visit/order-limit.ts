import { neighborOrderLimit } from "@/modules/catalog";
import type { CounterView } from "@/modules/kitchen/client";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { refillText } from "./refill-text";

export type OrderBlock = "closed" | "appetite" | "empty" | "coins" | null;

/**
 * Why a serving cannot be ordered (first reason wins), or null when it can.
 * Only for display: the server checks everything again.
 */
export function orderBlock(counter: CounterView, snapshot: Pick<VisitSnapshot, "allowance" | "visitor" | "dining">): OrderBlock {
  if (!snapshot.dining.opening.isOpen) return "closed";
  if (snapshot.allowance.appetiteLeft <= 0) return "appetite";
  if (neighborOrderLimit(counter.servings) <= 0) return "empty";
  if (snapshot.visitor.wallet.coins < counter.pricePerServing) return "coins";
  return null;
}

export function blockText(block: NonNullable<OrderBlock>, { host, allowance }: Pick<VisitSnapshot, "host" | "allowance">, nowMs: number): string {
  switch (block) {
    case "closed":
      return `A lanchonete de ${host.displayName} fechou. Espere na porta até ela abrir.`;
    case "appetite":
      return `Barriga cheia! Seu apetite volta ${refillText(allowance.appetiteRefillAt, nowMs)}.`;
    case "empty":
      return "Sobrou pouca comida: deixe o resto para os clientes do vizinho.";
    case "coins":
      return "Você não tem moedas para uma porção.";
  }
}

/** The menu of the café: each dish once, from the counter that has the most of it. */
export function dishesOnCounters(counters: readonly CounterView[]): CounterView[] {
  const best = new Map<string, CounterView>();
  for (const counter of counters) {
    if (!counter.recipeKey || counter.servings <= 0) continue;
    const known = best.get(counter.recipeKey);
    if (!known || counter.servings > known.servings) best.set(counter.recipeKey, counter);
  }
  return [...best.values()];
}
