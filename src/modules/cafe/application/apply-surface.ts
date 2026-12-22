import { applySurfaceTo, ensureSurfaceOwned, requireSurface } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

export type ApplySurfaceInput = { playerId: string; surfaceKey: string; now: Date };

/** Sets the floor or the wall (by the surface kind) to an owned surface. */
export async function applySurface(deps: CafeDeps, input: ApplySurfaceInput): Promise<void> {
  const { playerId, surfaceKey, now } = input;
  const cafe = await requireCafe(deps, playerId);
  const surface = requireSurface(surfaceKey);
  ensureSurfaceOwned(surface, await deps.surfaces.listKeys(playerId));

  await deps.cafes.updateSurfaces(playerId, applySurfaceTo({ floorKey: cafe.floorKey, wallKey: cafe.wallKey }, surface), now);
}
