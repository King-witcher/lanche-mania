import type { Furniture, Rotation } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { requireFurniture } from "./furniture";
import type { Cell, Layout, PlacementCandidate } from "./types";
import { doorCell, isAgainstWall, isWallPiece } from "./wall";

export type Footprint = { width: number; depth: number };

/** Quarter turns swap the sides; half turns keep them. */
export function footprint(furniture: Pick<Furniture, "size">, rotation: Rotation): Footprint {
  const { width, depth } = furniture.size;
  return rotation === 90 || rotation === 270 ? { width: depth, depth: width } : { width, depth };
}

/** Floor tiles a piece stands on: none for wall pieces, so nothing under them is blocked. */
export function occupiedCells(placement: PlacementCandidate): Cell[] {
  return isWallPiece(placement.furnitureKey) ? [] : coveredCells(placement);
}

/** Tiles of the footprint: on the floor, or along the foot of the wall for wall pieces. */
function coveredCells(placement: PlacementCandidate): Cell[] {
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
  | { ok: false; code: PlacementProblem };

export type PlacementProblem =
  | "cafe.out_of_bounds"
  | "cafe.overlap"
  | "cafe.unknown_furniture"
  | "cafe.not_on_wall"
  | "cafe.on_door";

const cellId = (cell: Cell) => `${cell.x},${cell.y}`;

/** What a piece keeps for itself: floor tiles, or stretches of one wall (both walls touch the corner tile). */
function takenSpots(placement: PlacementCandidate): string[] {
  const layer = isWallPiece(placement.furnitureKey) ? `wall${placement.rotation}:` : "floor:";
  return coveredCells(placement).map((cell) => layer + cellId(cell));
}

/**
 * Checks bounds, overlap and, for wall pieces, that they hang on a wall and
 * clear of the door. `ignoreItemId` excludes the item being moved,
 * so it does not collide with its own current position.
 */
export function canPlace(
  layout: Layout,
  candidate: PlacementCandidate,
  ignoreItemId?: string,
): PlacementCheck {
  try {
    const cells = coveredCells(candidate);
    if (!cells.every((cell) => isInside(cell, layout.size))) {
      return { ok: false, code: "cafe.out_of_bounds" };
    }
    if (isWallPiece(candidate.furnitureKey)) {
      if (!isAgainstWall(candidate)) return { ok: false, code: "cafe.not_on_wall" };
      const door = cellId(doorCell(layout.size));
      if (candidate.rotation === 90 && cells.some((cell) => cellId(cell) === door)) return { ok: false, code: "cafe.on_door" };
    }

    const taken = new Set(layout.items.filter((item) => item.id !== ignoreItemId).flatMap(takenSpots));
    if (takenSpots(candidate).some((spot) => taken.has(spot))) return { ok: false, code: "cafe.overlap" };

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
