import { MAX_CAFE_SIZE } from "@/modules/catalog";
import type { WorldBounds } from "./camera";
import { TILE_WIDTH } from "./iso";
import { WALL_HEIGHT } from "./wall-line";

export type Viewport = { width: number; height: number };

/** The HUD covers this much of the top. */
export const TOP_INSET = 72;
/** Rooms up to this size open whole; in a larger one the furniture opens as big as here. */
const WHOLE_UP_TO_SIZE = 12;
/** On a phone even that room is too small for a finger: no tile opens narrower than this, in CSS pixels. */
const MIN_TILE_PX = 38;
/** A remembered zoom opens at most this much closer than usual: the player may only have been looking at a detail. */
const CLOSEST_OF_USUAL = 2;
/** Zooming out stops here, relative to the zoom that fits the largest room: a small café sees the same city. */
const MIN_ZOOM_OF_LARGEST = 0.45;

export const roomBounds = (size: number): WorldBounds => {
  const half = (size * TILE_WIDTH) / 2;
  return { minX: -half, maxX: half, minY: -WALL_HEIGHT, maxY: half };
};

/** The zoom that shows the whole room, below the HUD. */
export function wholeRoomZoom(size: number, { width, height }: Viewport): number {
  const { minX, maxX, minY, maxY } = roomBounds(size);
  return Math.min(width / (maxX - minX), Math.max(100, height - TOP_INSET) / (maxY - minY)) * 0.9;
}

export const minZoom = (viewport: Viewport): number => wholeRoomZoom(MAX_CAFE_SIZE, viewport) * MIN_ZOOM_OF_LARGEST;

/** The zoom a café opens with. `chosen` is the last one the player left, if any. */
export function openingZoom(size: number, viewport: Viewport, chosen: number | null): number {
  const whole = wholeRoomZoom(size, viewport);
  const usual = Math.max(whole, wholeRoomZoom(WHOLE_UP_TO_SIZE, viewport), MIN_TILE_PX / TILE_WIDTH);
  return chosen === null ? usual : Math.min(Math.max(chosen, whole), usual * CLOSEST_OF_USUAL);
}
