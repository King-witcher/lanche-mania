import { countSeats, decorScore, matchPoints, sizeForTier } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type CafeView } from "./views";

export async function getCafeView(deps: CafeDeps, playerId: string): Promise<CafeView> {
  const cafe = await requireCafe(deps, playerId);
  const [items, stored, ownedSurfaceKeys] = await Promise.all([
    deps.items.listByPlayer(playerId),
    deps.stored.listByPlayer(playerId),
    deps.surfaces.listKeys(playerId),
  ]);
  const size = sizeForTier(cafe.expansionTier);
  const room = { items, floorKey: cafe.floorKey, wallKey: cafe.wallKey, doorKey: cafe.doorKey };

  return {
    tier: cafe.expansionTier,
    size,
    floorKey: cafe.floorKey,
    wallKey: cafe.wallKey,
    doorKey: cafe.doorKey,
    ownedSurfaceKeys,
    items: items.map(toPlacedItemView),
    stored,
    seats: countSeats({ size, items }),
    decorScore: decorScore(room),
    matchPoints: matchPoints(room),
  };
}
