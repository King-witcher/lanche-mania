import { canPlace, type CafeView, type PlacedItemView } from "@/modules/cafe/client";
import type { FloorPlan, Spot } from "./floor-plan";

export type Move = Spot & { itemId: string };

const sameSpot = (a: Spot, b: Spot) => a.x === b.x && a.y === b.y && a.rotation === b.rotation;

/** Next step to make the room match the plan; null when it already does. Moving is free. */
export function nextMove(cafe: Pick<CafeView, "size" | "items">, plan: FloorPlan): Move | null {
  const pending = misplaced(cafe.items, plan);
  const direct = pending.find(({ item, spot }) => fits(cafe, item, spot));
  if (direct) return { itemId: direct.item.id, ...direct.spot };

  // Every target is taken by another misplaced piece: set one of those aside.
  const [blocked] = pending;
  const blocker = blocked && pending.find(({ item }) => item.x === blocked.spot.x && item.y === blocked.spot.y);
  const aside = blocker && freeSpot(cafe, blocker.item);
  return blocker && aside ? { itemId: blocker.item.id, ...aside } : null;
}

function misplaced(items: readonly PlacedItemView[], plan: FloorPlan): { item: PlacedItemView; spot: Spot }[] {
  return Object.entries(plan).flatMap(([kind, spots]) => {
    const pieces = items.filter((item) => item.kind === kind);
    const used = spots.slice(0, pieces.length);
    const wandering = pieces.filter((item) => !used.some((spot) => sameSpot(item, spot)));
    const open = used.filter((spot) => !pieces.some((item) => sameSpot(item, spot)));
    return open.map((spot, i) => ({ item: wandering[i], spot }));
  });
}

function fits(cafe: Pick<CafeView, "size" | "items">, item: PlacedItemView, spot: Spot): boolean {
  return canPlace(cafe, { furnitureKey: item.furnitureKey, ...spot }, item.id).ok;
}

function freeSpot(cafe: Pick<CafeView, "size" | "items">, item: PlacedItemView): Spot | undefined {
  const { size } = cafe;
  const tiles = Array.from({ length: size * size }, (_, i): Spot => ({ x: i % size, y: Math.floor(i / size), rotation: item.rotation }));
  return tiles.find((spot) => fits(cafe, item, spot));
}
