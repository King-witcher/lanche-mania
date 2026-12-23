import type { Price } from "@/modules/catalog";
import { stockUp } from "../../domain/pantry";
import type { KitchenDeps } from "../ports";

export type StockPantryInput = { playerId: string; supplyKey: string; count: number; playerLevel: number; now: Date };

/** Puts seasonings or potions in the pantry. It does NOT charge: `play` debits the price in the same transaction. */
export async function stockPantry(
  { pantries }: KitchenDeps,
  { playerId, supplyKey, count, playerLevel, now }: StockPantryInput,
): Promise<{ price: Price }> {
  const { pantry, price } = stockUp(await pantries.find(playerId), supplyKey, count, playerLevel);
  await pantries.save(playerId, pantry, now);
  return { price };
}
