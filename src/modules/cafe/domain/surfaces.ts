import { findSurface, type Surface, type SurfaceKind } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";

export function requireSurface(key: string): Surface {
  const surface = findSurface(key);
  if (!surface) throw new DomainError("cafe.unknown_surface", undefined, { key });
  return surface;
}

/** Surfaces are bought once and then swapped freely. */
export function ensureCanAcquireSurface(
  surface: Surface,
  ownedKeys: readonly string[],
  playerLevel: number,
): void {
  if (ownedKeys.includes(surface.key)) {
    throw new DomainError("cafe.surface_owned", undefined, { key: surface.key });
  }
  if (playerLevel < surface.unlockLevel) {
    throw new DomainError("cafe.locked_by_level", undefined, {
      key: surface.key,
      unlockLevel: surface.unlockLevel,
    });
  }
}

export function ensureSurfaceOwned(surface: Surface, ownedKeys: readonly string[]): void {
  if (!ownedKeys.includes(surface.key)) {
    throw new DomainError("cafe.surface_not_owned", undefined, { key: surface.key });
  }
}

export type AppliedSurfaces = { floorKey: string; wallKey: string; doorKey: string };

const SLOT = { floor: "floorKey", wall: "wallKey", door: "doorKey" } as const satisfies Record<SurfaceKind, keyof AppliedSurfaces>;

/** Floor and wall are global styles: applying one replaces the current of its kind. */
export function applySurfaceTo({ floorKey, wallKey, doorKey }: AppliedSurfaces, surface: Surface): AppliedSurfaces {
  return { floorKey, wallKey, doorKey, [SLOT[surface.kind]]: surface.key };
}
