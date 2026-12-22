import type { Rotation } from "@/modules/catalog";
import { canPlace, ROTATIONS, type CafeView } from "@/modules/cafe/client";

/** A furniture ghost following the pointer: a new purchase or an item being moved. */
export type Placement = {
  furnitureKey: string;
  x: number;
  y: number;
  rotation: Rotation;
  /** null when buying a new item. */
  movingItemId: string | null;
};

export type ScreenMode =
  | { kind: "play" }
  | { kind: "edit"; selectedId: string | null }
  | { kind: "place"; placement: Placement; returnTo: "play" | "edit" };

export function nextRotation(rotation: Rotation): Rotation {
  return ROTATIONS[(ROTATIONS.indexOf(rotation) + 1) % ROTATIONS.length];
}

/** Client preview only; the server validates the placement again. */
export function placementFits(cafe: CafeView, placement: Placement): boolean {
  const { movingItemId, ...candidate } = placement;
  return canPlace({ size: cafe.size, items: cafe.items }, candidate, movingItemId ?? undefined).ok;
}

/** Where a new item's ghost starts: the first free tile from the middle out. */
export function initialPlacement(cafe: CafeView, furnitureKey: string): Placement {
  const middle = Math.floor(cafe.size / 2);
  const base: Placement = { furnitureKey, x: middle, y: middle, rotation: 0, movingItemId: null };
  for (let radius = 0; radius < cafe.size; radius++) {
    for (let dx = -radius; dx <= radius; dx++) {
      for (let dy = -radius; dy <= radius; dy++) {
        const candidate = { ...base, x: middle + dx, y: middle + dy };
        if (placementFits(cafe, candidate)) return candidate;
      }
    }
  }
  return base;
}
