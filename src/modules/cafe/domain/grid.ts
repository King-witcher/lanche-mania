import type { Furniture, Rotation } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { requireFurniture } from "./furniture";
import type { Cell, Layout, PlacementCandidate } from "./types";

export type Footprint = { width: number; depth: number };

/** Quarter turns swap the sides; half turns keep them. */
export function footprint(furniture: Pick<Furniture, "size">, rotation: Rotation): Footprint {
  const { width, depth } = furniture.size;
  return rotation === 90 || rotation === 270 ? { width: depth, depth: width } : { width, depth };
}

export function occupiedCells(placement: PlacementCandidate): Cell[] {
  const { width, depth } = footprint(requireFurniture(placement.furnitureKey), placement.rotation);
  const cells: Cell[] = [];
  for (let dx = 0; dx < width; dx++) {
    for (let dy = 0; dy < depth; dy++) cells.push({ x: placement.x + dx, y: placement.y + dy });
  }
  return cells;
}

export function isInside(cell: Cell, size: number): boolean {
  return cell.x >= 0 && cell.y >= 0 && cell.x < size && cell.y < size;
}

export type PlacementCheck =
  | { ok: true }
  | { ok: false; code: "cafe.out_of_bounds" | "cafe.overlap" | "cafe.unknown_furniture" };

const cellId = (cell: Cell) => `${cell.x},${cell.y}`;

/**
 * Checks bounds and overlap. `ignoreItemId` excludes the item being moved,
 * so it does not collide with its own current position.
 */
export function canPlace(
  layout: Layout,
  candidate: PlacementCandidate,
  ignoreItemId?: string,
): PlacementCheck {
  try {
    const cells = occupiedCells(candidate);
    if (!cells.every((cell) => isInside(cell, layout.size))) {
      return { ok: false, code: "cafe.out_of_bounds" };
    }

    const taken = new Set(
      layout.items
        .filter((item) => item.id !== ignoreItemId)
        .flatMap((item) => occupiedCells(item).map(cellId)),
    );
    if (cells.some((cell) => taken.has(cellId(cell)))) return { ok: false, code: "cafe.overlap" };

    return { ok: true };
  } catch (error) {
    if (error instanceof DomainError && error.code === "cafe.unknown_furniture") {
      return { ok: false, code: "cafe.unknown_furniture" };
    }
    throw error;
  }
}

export function ensureCanPlace(
  layout: Layout,
  candidate: PlacementCandidate,
  ignoreItemId?: string,
): void {
  const check = canPlace(layout, candidate, ignoreItemId);
  if (!check.ok) throw new DomainError(check.code, undefined, { ...candidate });
}
