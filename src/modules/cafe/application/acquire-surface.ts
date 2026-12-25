import type { Price } from "@/modules/catalog";
import { ensureCanAcquireSurface, ensureEventOpen, ownsSurfaceInSomeColor, requireSurface, surfacePriceFor } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

export type AcquireSurfaceInput = {
  playerId: string;
  surfaceKey: string;
  playerLevel: number;
  now: Date;
};

/** `isNewPiece`: false when the player already had it in another color. */
export type AcquireSurfaceResult = { price: Price; isNewPiece: boolean };

/** Adds the surface, in this color, to the player's collection; does not apply it. */
export async function acquireSurface(
  deps: CafeDeps,
  input: AcquireSurfaceInput,
): Promise<AcquireSurfaceResult> {
  const { playerId, surfaceKey, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const surface = requireSurface(surfaceKey);
  ensureEventOpen(surface, now);
  const ownedKeys = await deps.surfaces.listKeys(playerId);
  ensureCanAcquireSurface(surface, ownedKeys, playerLevel);

  await deps.surfaces.add(playerId, [surface.key], now);
  return {
    price: surfacePriceFor(surface, ownedKeys, playerLevel),
    isNewPiece: !ownsSurfaceInSomeColor(surface.key, ownedKeys),
  };
}
