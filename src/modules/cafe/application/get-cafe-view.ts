import { countSeats, decorScore, sizeForTier } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";
import { toPlacedItemView, type CafeView } from "./views";

export async function getCafeView(deps: CafeDeps, playerId: string): Promise<CafeView> {
  const cafe = await requireCafe(deps, playerId);
  const items = await deps.items.listByPlayer(playerId);
  const stored = await deps.stored.listByPlayer(playerId);
  const ownedSurfaceKeys = await deps.surfaces.listKeys(playerId);
  const size = sizeForTier(cafe.expansionTier);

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
    decorScore: decorScore(items, cafe.doorKey),
  };
}
