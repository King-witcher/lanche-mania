import { TILE_HEIGHT, TILE_WIDTH, type Point } from "../iso";
import { CROSSING, ROAD_WIDTH, type City, type Span } from "./city-plan";

export const CAR_LENGTH = 3;
export const CAR_WIDTH = 1.5;
/** From the intersection to where a car's center waits: past the zebra crossing, plus half a car. */
const STOP_SETBACK = CROSSING.offset + CROSSING.length + 0.15 + CAR_LENGTH / 2;
const OFFSCREEN = 220;
/** Free road before a lane starts, where the next cars wait to come in. */
const ENTRY_ROOM = 9;

/** `stopAt`: where to wait for the light; `clearAt`: the first point where the car blocks nothing. */
export type Crossing = { stopAt: number; clearAt: number; /** 0 or 1: neighbors alternate. */ phase: number };

/** One direction of a road. Cars keep to the right, as in Brazil. */
export type Lane = {
  axis: "x" | "y";
  direction: 1 | -1;
  /** Coordinate of the lane's center on the other axis. */
  at: number;
  start: number;
  length: number;
  crossings: Crossing[];
};

export function cityLanes(city: City): Lane[] {
  const along = (axis: Lane["axis"]) => {
    const [roads, crossed] = axis === "y" ? [city.roads.x, city.roads.y] : [city.roads.y, city.roads.x];
    return roads.flatMap((road, i) => ([1, -1] as const).flatMap((direction) => makeLane(city, axis, road, i, direction, crossed)));
  };
  return [...along("x"), ...along("y")];
}

/** The lane right by the café's door, and how far along it the door is. */
export function doorStop(city: City, lanes: readonly Lane[]): { lane: Lane; stopAt: number } | null {
  const road = city.roads.x.findLast((r) => r.to < 0);
  const lane = lanes.find((l) => l.axis === "y" && l.direction === -1 && road && l.at > road.from && l.at < road.to);
  return lane ? { lane, stopAt: lane.start - (city.doorY + 0.5) } : null;
}

export function positionOn(lane: Lane, s: number): Point {
  const along = lane.start + lane.direction * s;
  return lane.axis === "x" ? { x: along, y: lane.at } : { x: lane.at, y: along };
}

export function insideCrossing(lane: Lane, s: number): boolean {
  return lane.crossings.some((c) => s > c.stopAt && s < c.clearAt);
}

function makeLane(city: City, axis: Lane["axis"], road: Span, index: number, direction: 1 | -1, crossed: readonly Span[]): Lane[] {
  // Keeping right: to +y the right side is −x; to +x it is +y.
  const side = axis === "y" ? -direction : direction;
  const at = (road.from + road.to) / 2 + (side * ROAD_WIDTH) / 4;
  const visible = visibleSpan(city, axis, at);
  if (visible.to - visible.from < 20) return [];
  const crossingsFrom = (start: number): Crossing[] => {
    const toS = (coordinate: number) => (coordinate - start) * direction;
    return crossed
      .map((other, j) => {
        const [enter, leave] = direction === 1 ? [other.from, other.to] : [other.to, other.from];
        return { stopAt: toS(enter) - STOP_SETBACK, clearAt: toS(leave) + STOP_SETBACK, phase: (index + j) % 2 };
      })
      .sort((a, b) => a.stopAt - b.stopAt);
  };
  // Cars show up a little before the start: never in the middle of an intersection.
  let start = direction === 1 ? visible.from : visible.to;
  while (crossingsFrom(start).some((c) => c.stopAt < CAR_LENGTH && c.clearAt > -ENTRY_ROOM)) start -= direction;
  const length = direction === 1 ? visible.to - start : start - visible.from;
  const crossings = crossingsFrom(start).filter((c) => c.stopAt > 0);
  return [{ axis, direction, at, start, length, crossings }];
}

/** The stretch of a line of tiles that crosses the visible city. */
function visibleSpan({ view }: City, axis: Lane["axis"], at: number): Span {
  const [halfW, halfH] = [TILE_WIDTH / 2, TILE_HEIGHT / 2];
  const across = { from: (view.minX - OFFSCREEN) / halfW, to: (view.maxX + OFFSCREEN) / halfW };
  const down = { from: (view.minY - OFFSCREEN) / halfH, to: (view.maxY + OFFSCREEN) / halfH };
  // Screen x grows with x − y and screen y with x + y.
  const horizontal = axis === "x" ? { from: at + across.from, to: at + across.to } : { from: at - across.to, to: at - across.from };
  return { from: Math.max(horizontal.from, down.from - at), to: Math.min(horizontal.to, down.to - at) };
}
