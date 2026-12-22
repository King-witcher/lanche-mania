import { DomainError } from "@/shared/kernel";
import { requireFurniture } from "./furniture";
import type { PlacedItem } from "./types";

/**
 * A café without any counter has no seats, and without any stove no food.
 * Extra ones unlock by level, so selling (or storing) the last one could leave a
 * beginner stuck with no way to buy another.
 */
export function ensureNotLastAppliance(items: readonly PlacedItem[], item: PlacedItem): void {
  const { kind } = requireFurniture(item.furnitureKey);
  if (kind !== "stove" && kind !== "counter") return;

  const hasAnother = items.some(
    (other) => other.id !== item.id && requireFurniture(other.furnitureKey).kind === kind,
  );
  if (!hasAnother) throw new DomainError(`cafe.last_${kind}`, undefined, { itemId: item.id });
}
