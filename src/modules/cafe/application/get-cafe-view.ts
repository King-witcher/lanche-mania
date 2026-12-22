import { countSeats, decorScore, sizeForTier } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type CafeView } from "./views";

export async function getCafeView(deps: CafeDeps, playerId: string): Promise<CafeView> {
  const cafe = await requireCafe(deps, playerId);
  const items = await deps.items.listByPlayer(playerId);
  const ownedSurfaceKeys = await deps.surfaces.listKeys(playerId);

  return {
    tier: cafe.expansionTier,
    size: sizeForTier(cafe.expansionTier),
    floorKey: cafe.floorKey,
    wallKey: cafe.wallKey,
    ownedSurfaceKeys,
    items: items.map(toPlacedItemView),
    seats: countSeats(items),
    decorScore: decorScore(items),
  };
}
