import type { Cell, Point } from "./iso";

type Footprint = { width: number; depth: number };

/** Center of a footprint on the floor, in fractional tiles. */
export const footprintCenter = (cell: Cell, { width, depth }: Footprint): Point => ({
  x: cell.x + width / 2,
  y: cell.y + depth / 2,
});

/**
 * Top-left tile for a piece whose center is under `floor`, always inside the
 * walls. `offset` is how far from the center it was grabbed, so it does not
 * jump to the pointer when a drag starts.
 */
export function snapToGrid(floor: Point, footprint: Footprint, size: number, offset: Point = { x: 0, y: 0 }): Cell {
  const snap = (position: number, side: number) => Math.max(0, Math.min(size - side, Math.round(position - side / 2)));
  return { x: snap(floor.x - offset.x, footprint.width), y: snap(floor.y - offset.y, footprint.depth) };
}

/** Slightly outside the walls still counts: the ghost sticks to the edge. */
export function isNearGrid({ x, y }: Point, size: number, margin = 1): boolean {
  return x >= -margin && y >= -margin && x <= size + margin && y <= size + margin;
}
