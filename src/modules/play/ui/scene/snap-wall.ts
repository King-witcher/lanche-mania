import type { Rotation } from "@/modules/catalog";
import { TILE_WIDTH, type Cell, type Point } from "./iso";

export type WallSpot = Cell & { rotation: Rotation };

/** How far from the back corner a world point is along the wall it is on (or in front of), in tiles. */
export const alongWall = (world: Point): number => Math.abs(world.x) / (TILE_WIDTH / 2);

/**
 * The stretch of wall centered under a world point: the right half of the room
 * looks at one wall and the left half at the other, so it works from the floor too.
 * `offset` is how far from its center the piece was grabbed.
 */
export function snapToWall(world: Point, width: number, size: number, offset = 0): WallSpot {
  const start = Math.max(0, Math.min(size - width, Math.round(alongWall(world) - offset - width / 2)));
  return world.x < 0 ? { x: 0, y: start, rotation: 90 } : { x: start, y: 0, rotation: 0 };
}

/** Over one of the walls, or slightly past its ends or its top. */
export function isOnWalls(world: Point, size: number, wallHeight: number, margin = 1): boolean {
  const foot = Math.abs(world.x) / 2;
  return alongWall(world) <= size + margin && world.y <= foot && world.y >= foot - wallHeight - margin * TILE_WIDTH;
}
