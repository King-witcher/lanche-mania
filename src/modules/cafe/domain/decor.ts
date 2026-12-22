import { requireFurniture } from "./furniture";
import type { PlacedItem } from "./types";

/** Sum of catalog decorScore; the dining module turns it into a demand bonus. */
export function decorScore(items: readonly PlacedItem[]): number {
  return items.reduce((sum, item) => sum + requireFurniture(item.furnitureKey).decorScore, 0);
}
