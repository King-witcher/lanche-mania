import type { Rotation } from "@/modules/catalog";
import { requireFurniture } from "./furniture";
import type { Cell, PlacementCandidate } from "./types";

/**
 * Wall pieces (GDD §8) hang on the two back walls. They use the same (x, y) as
 * furniture, the tile at the foot of the wall, and the rotation tells the wall:
 * 0 is the right one (along y = 0) and 90 the left one (along x = 0).
 */
export const WALL_ROTATIONS: readonly Rotation[] = [0, 90];

export const isWallPiece = (furnitureKey: string): boolean => requireFurniture(furnitureKey).kind === "wall_decor";

export function isAgainstWall({ x, y, rotation }: Pick<PlacementCandidate, "x" | "y" | "rotation">): boolean {
  return (rotation === 0 && y === 0) || (rotation === 90 && x === 0);
}

/** The same distance from the back corner, on the other wall. */
export function onOtherWall<T extends Pick<PlacementCandidate, "x" | "y" | "rotation">>(piece: T): T {
  return { ...piece, x: piece.y, y: piece.x, rotation: piece.rotation === 0 ? 90 : 0 };
}

/** The door is on the left wall, near the front. Expanding moves it past everything already hanging there. */
export function doorCell(size: number): Cell {
  return { x: 0, y: Math.max(0, size - 2) };
}
