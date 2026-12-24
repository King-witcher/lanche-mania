import { priceAt, shopKeyOf, type Price } from "@/modules/catalog";
import { ensureCanAcquireSurface, ensureEventOpen, requireSurface } from "../domain";
import { requireCafe } from "./load-cafe";
import type { CafeDeps } from "./ports";

export type AcquireSurfaceInput = {
  playerId: string;
  surfaceKey: string;
  playerLevel: number;
  now: Date;
};

/** Adds the surface to the player's collection, in every color; does not apply it. */
export type AcquireSurfaceResult = { price: Price };

export async function acquireSurface(
  deps: CafeDeps,
  input: AcquireSurfaceInput,
): Promise<AcquireSurfaceResult> {
  const { playerId, surfaceKey, playerLevel, now } = input;
  await requireCafe(deps, playerId);
  const surface = requireSurface(surfaceKey);
  ensureEventOpen(surface, now);
  ensureCanAcquireSurface(surface, await deps.surfaces.listKeys(playerId), playerLevel);

  await deps.surfaces.add(playerId, [shopKeyOf(surface.key)], now);
  return { price: priceAt(surface, playerLevel) };
}
