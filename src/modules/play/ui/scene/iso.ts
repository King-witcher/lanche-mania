export { cellKey } from "@/modules/cafe/client";

/**
 * Isometric projection with 64x32 tiles. "World" coordinates are pixels
 * before camera pan/zoom; tile (0, 0) has its top corner at world (0, 0).
 */
export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
/** Sprites are drawn at 6x the scene scale: sharp at the maximum zoom (3x) on 2x screens. */
export const SPRITE_SCALE = 1 / 6;
const HALF_W = TILE_WIDTH / 2;
const HALF_H = TILE_HEIGHT / 2;

export type Point = { x: number; y: number };
export type Cell = { x: number; y: number };

/** Accepts fractional tiles: (2.5, 3.5) is the center of tile (2, 3). */
export function tileToWorld(x: number, y: number): Point {
  return { x: (x - y) * HALF_W, y: (x + y) * HALF_H };
}

/** The point of the floor under a world point, in fractional tiles. */
export function worldToFloor(point: Point): Point {
  return {
    x: (point.y / HALF_H + point.x / HALF_W) / 2,
    y: (point.y / HALF_H - point.x / HALF_W) / 2,
  };
}

export function worldToTile(point: Point): Cell {
  const { x, y } = worldToFloor(point);
  return { x: Math.floor(x), y: Math.floor(y) };
}

/** Painter's order: higher x + y is closer to the viewer. */
export function depthOf(x: number, y: number): number {
  return x + y;
}

/** Between one tile and the next there are 10 steps, to layer what shares a tile (a plate on its table). */
export const zIndexOf = (depth: number) => depth * 10;
export const zIndexAt = (x: number, y: number) => zIndexOf(depthOf(x, y));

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
