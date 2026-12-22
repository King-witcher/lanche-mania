import { requireFurniture } from "./furniture";
import { requireSurface } from "./surfaces";
import type { PlacedItem } from "./types";

/** Sum of catalog decorScore of the furniture and of the door in use; the dining module turns it into a demand bonus. */
export function decorScore(items: readonly PlacedItem[], doorKey: string): number {
  const door = requireSurface(doorKey);
  const doorScore = door.kind === "door" ? door.decorScore : 0;
  return items.reduce((sum, item) => sum + requireFurniture(item.furnitureKey).decorScore, doorScore);
}
