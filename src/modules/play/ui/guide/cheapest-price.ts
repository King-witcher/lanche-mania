import { FURNITURE, type FurnitureKind, type Price } from "@/modules/catalog";

/** The least a piece of this kind costs in coins at this level; undefined while none is on sale. */
export function cheapestPrice(kind: FurnitureKind, level: number): Price | undefined {
  return FURNITURE.filter((f) => f.kind === kind && f.unlockLevel <= level && f.price.currency === "coins")
    .map((f) => f.price)
    .sort((a, b) => a.amount - b.amount)[0];
}
