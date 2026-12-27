import { findRecipe } from "@/modules/catalog";
import { hasCounterFor, stoveStatusAt } from "@/modules/kitchen/client";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { cheapestPrice } from "./cheapest-price";
import type { NextStep } from "./guide-types";

/** With one counter per stove and these two for what is left of older dishes, waiting is fine. */
const ENOUGH_SPARE = 2;

/**
 * A ready dish that no counter takes holds a stove until something sells out:
 * one more counter is the way out. Null when nothing is stuck, when the player
 * cannot buy one yet, and with `ENOUGH_SPARE` counters: then it is only a matter
 * of selling what is there.
 */
export function freeCounterStep({ kitchen, progress, wallet }: GameSnapshot, nowMs: number): NextStep | null {
  const { stoves, counters } = kitchen;
  const stuck = stoves.find(
    (stove) => stove.recipeKey && stoveStatusAt(stove, nowMs) === "ready" && !hasCounterFor(counters, stove.recipeKey),
  );
  const price = cheapestPrice("counter", progress.level);
  if (!stuck?.recipeKey || counters.length - stoves.length >= ENOUGH_SPARE || !price || price.amount > wallet.coins) return null;
  const dish = findRecipe(stuck.recipeKey)?.name ?? "O prato";
  return { text: `${dish} espera um balcão livre: compre mais um na Loja.`, target: { kind: "shop", section: "counter" } };
}
