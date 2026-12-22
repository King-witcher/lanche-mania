/**
 * Isometric projection with 64x32 tiles. "World" coordinates are pixels
 * before camera pan/zoom; tile (0, 0) has its top corner at world (0, 0).
 */
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
const HALF_W = TILE_WIDTH / 2;
const HALF_H = TILE_HEIGHT / 2;

export type Point = { x: number; y: number };
export type Cell = { x: number; y: number };

/** Accepts fractional tiles: (2.5, 3.5) is the center of tile (2, 3). */
export function tileToWorld(x: number, y: number): Point {
  return { x: (x - y) * HALF_W, y: (x + y) * HALF_H };
}

export function tileCenter(cell: Cell): Point {
  return tileToWorld(cell.x + 0.5, cell.y + 0.5);
}

export function worldToTile(point: Point): Cell {
  const fx = (point.y / HALF_H + point.x / HALF_W) / 2;
  const fy = (point.y / HALF_H - point.x / HALF_W) / 2;
  return { x: Math.floor(fx), y: Math.floor(fy) };
}

/** Painter's order: higher x + y is closer to the viewer. */
export function depthOf(x: number, y: number): number {
  return x + y;
}

export const cellKey = (cell: Cell) => `${cell.x},${cell.y}`;

export function isInsideGrid(cell: Cell, size: number): boolean {
  return cell.x >= 0 && cell.y >= 0 && cell.x < size && cell.y < size;
}

/** Diamond corners of a tile area, flattened for Graphics.poly. */
export function areaPolygon(x: number, y: number, width = 1, depth = 1): number[] {
  const top = tileToWorld(x, y);
  const right = tileToWorld(x + width, y);
  const bottom = tileToWorld(x + width, y + depth);
  const left = tileToWorld(x, y + depth);
  return [top.x, top.y, right.x, right.y, bottom.x, bottom.y, left.x, left.y];
}
