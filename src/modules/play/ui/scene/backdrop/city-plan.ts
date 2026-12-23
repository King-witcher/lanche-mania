import { MAX_CAFE_SIZE } from "@/modules/catalog";
import type { WorldBounds } from "../camera";
import { tileToWorld, type Cell, type Point } from "../iso";
import { noise } from "./noise";

/**
 * The city around the café, in room tiles: a grid of roads and the blocks
 * between them. The café has a block of its own with room for its biggest size:
 * it grows over its garden, and nothing else in the city ever moves.
 * The city is finite: the camera never leaves `view`.
 *
 * Every measure below is an even number of tiles, like the room itself: paving
 * slabs are 2 × 2 and their joints line up with the café's floor everywhere.
 */
export type Span = { from: number; to: number };
export type Rect = { x: Span; y: Span };
/** `neighbors`: buildings too, some of which give place to neighbors' cafés. */
export type BlockKind = "cafe" | "neighbors" | "buildings" | "park";
/** `area` goes from curb to curb, sidewalks included. */
export type Block = { area: Rect; kind: BlockKind };

export type City = {
  size: number;
  doorY: number;
  /** `x`: roads running along y, by the x they span; `y`: the other way around. */
  roads: { x: Span[]; y: Span[] };
  blocks: Block[];
  view: WorldBounds;
};

export const ROAD_WIDTH = 4;
export const SIDEWALK = 2;
export const SLAB = 2;
/** Paving around the room and the strip of garden after it. */
export const APRON = 2;
export const GARDEN = 2;
/** The back walls hide what is right behind them, so the sidewalk there is wider. */
const BEHIND_WALLS = 4;
/** Where people walk outside the door: next to the curb, and along the sidewalk. */
export const CURBSIDE_X = 0.35 - BEHIND_WALLS;
export const SIDEWALK_X = 2.1 - BEHIND_WALLS;
/** The line for a ride home, along the curb: `fromDoor` is where the first one stands, by the back of the stopped car. */
export const PICKUP_LINE = { places: 6, spacing: 0.95, fromDoor: 1.2 } as const;
/** Bikes ride and park between the two, still in sight over the back wall. */
export const BIKE_LANE_X = 0.75 - BEHIND_WALLS;
/** Along that sidewalk, just past the corner of the block. */
export const CORNER_Y = 0.5 - BEHIND_WALLS;
/** Zebra crossings sit this far from the intersection, and are this long. */
export const CROSSING = { offset: 0.25, length: 1.3 } as const;
const BLOCK_SIZE = 22;
const ROADS_EACH_SIDE = 5;
/** What the camera may show around the center of the café's lot, in world px. */
const VIEW_HALF = { x: 1500, y: 1600 };
/** Tall things standing just outside the view still show their tops. */
const OFFSCREEN_MARGIN = 260;

export function planCity(size: number, doorY: number): City {
  const lines = roadLines();
  const center = tileToWorld(MAX_CAFE_SIZE / 2, MAX_CAFE_SIZE / 2);
  const view = {
    minX: center.x - VIEW_HALF.x,
    maxX: center.x + VIEW_HALF.x,
    minY: center.y - VIEW_HALF.y,
    maxY: center.y + VIEW_HALF.y,
  };
  const blocks: Block[] = [];
  for (let i = 0; i < lines.length - 1; i++) {
    for (let j = 0; j < lines.length - 1; j++) {
      const area = { x: { from: lines[i].to, to: lines[i + 1].from }, y: { from: lines[j].to, to: lines[j + 1].from } };
      const kind = blockKind(i - (ROADS_EACH_SIDE - 1), j - (ROADS_EACH_SIDE - 1));
      if (isRectInView(area, view)) blocks.push({ area, kind });
    }
  }
  return { size, doorY, roads: { x: lines, y: lines }, blocks, view };
}

/** The same lines serve both directions: the café's block is square. */
function roadLines(): Span[] {
  const pitch = BLOCK_SIZE + ROAD_WIDTH;
  const before = Array.from({ length: ROADS_EACH_SIDE }, (_, k) => -BEHIND_WALLS - ROAD_WIDTH - k * pitch).reverse();
  const after = Array.from({ length: ROADS_EACH_SIDE }, (_, k) => MAX_CAFE_SIZE + APRON + GARDEN + SIDEWALK + k * pitch);
  return [...before, ...after].map((from) => ({ from, to: from + ROAD_WIDTH }));
}

/** Column and row counted from the café's block. */
function blockKind(column: number, row: number): BlockKind {
  if (column === 0 && row === 0) return "cafe";
  // Across the street from the café, on the sides whose fronts look at it.
  if ((column === -1 && row === 0) || (column === 0 && row === -1)) return "neighbors";
  // A square right in front of the café keeps the view open.
  if (column === 0 && row === 1) return "park";
  return noise(column, row, 7) < 0.16 ? "park" : "buildings";
}

/** Where the person in this place of the line stands, from 0. */
export function pickupSpot(doorY: number, place: number): Point {
  return { x: CURBSIDE_X, y: doorY + PICKUP_LINE.fromDoor + place * PICKUP_LINE.spacing };
}

/** The painted curb: from the front of the stopped car to the end of the line. */
export function pickupCurb(doorY: number): Span {
  return { from: doorY - 1.2, to: pickupSpot(doorY, PICKUP_LINE.places - 1).y + 0.55 };
}

export function shrink({ x, y }: Rect, by: number): Rect {
  return { x: { from: x.from + by, to: x.to - by }, y: { from: y.from + by, to: y.to - by } };
}

export function isPointInView({ x, y }: Cell, view: WorldBounds, margin = OFFSCREEN_MARGIN): boolean {
  const at = tileToWorld(x, y);
  return at.x > view.minX - margin && at.x < view.maxX + margin && at.y > view.minY - margin && at.y < view.maxY + margin;
}

function isRectInView({ x, y }: Rect, view: WorldBounds): boolean {
  const m = OFFSCREEN_MARGIN;
  return (
    tileToWorld(x.to, y.from).x > view.minX - m &&
    tileToWorld(x.from, y.to).x < view.maxX + m &&
    tileToWorld(x.to, y.to).y > view.minY - m &&
    tileToWorld(x.from, y.from).y < view.maxY + m
  );
}
