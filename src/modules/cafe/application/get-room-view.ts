import { countSeats, sizeForTier } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type RoomView } from "./views";

export async function getRoomView(deps: CafeDeps, playerId: string): Promise<RoomView> {
  const cafe = await requireCafe(deps, playerId);
  const [items, stored, ownedSurfaceKeys] = await Promise.all([
    deps.items.listByPlayer(playerId),
    deps.stored.listByPlayer(playerId),
    deps.surfaces.listKeys(playerId),
  ]);
  const size = sizeForTier(cafe.expansionTier);

  return {
    name: cafe.name,
    tier: cafe.expansionTier,
    size,
    comfortLevel: cafe.comfortLevel,
    floorKey: cafe.floorKey,
    wallKey: cafe.wallKey,
    doorKey: cafe.doorKey,
    ownedSurfaceKeys,
    items: items.map(toPlacedItemView),
    stored,
    seats: countSeats({ size, items }),
  };
}
