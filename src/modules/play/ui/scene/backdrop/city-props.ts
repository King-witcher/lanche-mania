import type { Cell } from "../iso";
import type { PropKind } from "./backdrop-art";
import { APRON, isPointInView, SIDEWALK, shrink, SLAB, type Block, type City, type Rect, type Span } from "./city-plan";
import { noise } from "./noise";

/**
 * `mirrored` buildings look to +y instead of +x. `planted` trees stand in a
 * square of soil cut into the sidewalk. Buildings are positioned by their far
 * corner, everything else by its center.
 */
export type Prop = Cell & { kind: PropKind; variant: number; mirrored?: boolean; planted?: boolean };

/** Building footprint when it looks to +x; mirroring swaps the sides. */
export const BUILDING_SIZE = { width: 4, depth: 5 } as const;
const BUILDING_GAP = 0.35;
/** The middle of the slab next to the curb. */
const CURB_INSET = SLAB / 2;
/** What a tree covers, in tiles: along x − y to each side, and along x + y upwards. */
const TREE_REACH = { sideways: 1.5, up: 8 };
/** Along the curb by the café's door: free of trees, so arrivals and the line for a ride are always visible. */
const DOOR_CLEARING = { before: 3, after: 8.5 };

/** Half of what the front and the side of a building take along x − y, in tiles. */
const BUILDING_REACH = (BUILDING_SIZE.width + BUILDING_SIZE.depth) / 2;

/** Everything standing in the city, except on the `taken` lots and what would hide the cafés there. Same input, same city. */
export function cityProps(city: City, taken: readonly Prop[] = []): Prop[] {
  const givesWay = (prop: Prop) =>
    taken.some((lot) => (prop.kind === "building" ? lot.x === prop.x && lot.y === prop.y : isNear(prop, lot) || (prop.kind === "tree" && hides(prop, lot))));
  return city.blocks
    .flatMap((block) => [...curbProps(block, city), ...insideProps(block, city)])
    .filter((prop) => isPointInView(prop, city.view) && !givesWay(prop));
}

function insideProps(block: Block, { size }: City): Prop[] {
  if (block.kind === "cafe") return gardenProps(block.area, size);
  if (block.kind === "park") return parkProps(shrink(block.area, SIDEWALK));
  const lot = shrink(block.area, SIDEWALK);
  const buildings = lotBuildings(lot);
  const isFree = (p: Cell) => !buildings.some((b) => isNear(p, b));
  return [...buildings, ...greenery(shrink(lot, 0.5), 0.42).filter(isFree)];
}

/**
 * Buildings line the two edges of a block whose fronts we can see: the ones
 * looking to +x and to +y. The other two edges show gardens.
 */
export function lotBuildings(lot: Rect): Prop[] {
  const { width, depth } = BUILDING_SIZE;
  const column = fillSpan(lot.y, depth).map((y) => ({ x: lot.x.to - width, y, mirrored: false }));
  const row = fillSpan({ from: lot.x.from, to: lot.x.to - width - BUILDING_GAP }, depth).map((x) => ({
    x,
    y: lot.y.to - width,
    mirrored: true,
  }));
  const first = Math.floor(noise(lot.x.from, lot.y.from, 3) * 8);
  // An odd step walks through all 8 drawings before repeating: no twins side by side.
  const step = 1 + 2 * Math.floor(noise(lot.x.from, lot.y.from, 4) * 4);
  return [...column, ...row].map((at, i) => ({ ...at, kind: "building", variant: first + i * step }));
}

/** As many lots of `length` as fit, spread evenly from end to end. */
function fillSpan({ from, to }: Span, length: number): number[] {
  const count = Math.floor((to - from + BUILDING_GAP) / (length + BUILDING_GAP));
  const gap = count > 1 ? (to - from - count * length) / (count - 1) : 0;
  return Array.from({ length: count }, (_, i) => from + i * (length + Math.min(gap, 1.5)));
}

/** Trees and lamps take turns along the four curbs. */
function curbProps({ area, kind }: Block, { doorY }: City): Prop[] {
  const { x, y } = shrink(area, CURB_INSET);
  const along = (span: Span) => steps(span.from + SLAB, span.to - SLAB, 2 * SLAB);
  const byDoor = (at: number) => kind === "cafe" && at > doorY - DOOR_CLEARING.before && at < doorY + DOOR_CLEARING.after;
  const spots: Cell[] = [
    ...along(y).filter((at) => !byDoor(at)).map((at) => ({ x: x.from, y: at })),
    ...along(x).map((at) => ({ x: at, y: y.from })),
    ...along(y).map((at) => ({ x: x.to, y: at })),
    ...along(x).map((at) => ({ x: at, y: y.to })),
  ];
  return spots.map((at, i): Prop =>
    i % 2 === 1
      ? { ...at, kind: "lamp", variant: 0 }
      : { ...at, kind: "tree", variant: Math.floor(noise(at.x, at.y, 5) * 100), planted: true },
  );
}

/** Whatever the room does not use yet. Plants never move: a bigger room only takes the place of some. */
function gardenProps(area: Rect, size: number): Prop[] {
  const lot = shrink(area, SIDEWALK);
  const edge = size + APRON + 0.4;
  return greenery({ x: { from: 0.5, to: lot.x.to - 0.5 }, y: { from: 0.5, to: lot.y.to - 0.5 } }, 0.3)
    .filter((p) => (p.x > edge || p.y > edge) && !(p.kind === "tree" && hidesRoom(p, size)))
    .concat(
      steps(APRON, lot.x.to - 1, 4.5).flatMap((at, i): Prop[] => [
        { kind: "bush", x: at, y: lot.y.to - 0.9, variant: i },
        { kind: "bush", x: lot.x.to - 0.9, y: at, variant: i + 1 },
      ]),
    );
}

/** The garden is in front of the room: a tree there covers what is up to its height behind it. */
function hidesRoom({ x, y }: Cell, size: number): boolean {
  const column = Math.abs(x - y);
  return column < size + TREE_REACH.sideways && x + y - TREE_REACH.up < 2 * size - column;
}

function parkProps(lot: Rect): Prop[] {
  const center = { x: (lot.x.from + lot.x.to) / 2, y: (lot.y.from + lot.y.to) / 2 };
  const onPath = (p: Cell) =>
    Math.abs(p.x - center.x) < 1.6 || Math.abs(p.y - center.y) < 1.6 || Math.hypot(p.x - center.x, p.y - center.y) < 4.6;
  return [
    { kind: "fountain", ...center, variant: 0 },
    { kind: "bench", x: center.x - 2.9, y: center.y + 2.2, variant: 0 },
    { kind: "bench", x: center.x + 2.2, y: center.y - 2.9, variant: 0, mirrored: true },
    ...greenery(shrink(lot, 0.6), 0.5).filter((p) => !onPath(p)),
  ];
}

/** Scattered trees (`density` per 9 tiles), bushes, flowers and grass. */
function greenery({ x, y }: Rect, density: number): Prop[] {
  const trees = scatter({ x, y }, 3, 1, density).map((p): Prop => ({ ...p, kind: p.variant % 4 === 0 ? "bush" : "tree" }));
  const details = scatter({ x, y }, 1.7, 2, 0.3).map((p): Prop => ({ ...p, kind: p.variant % 3 === 0 ? "flowers" : "tuft" }));
  return [...trees, ...details];
}

/** One jittered point per `step`-sized cell, kept with probability `density`. */
function scatter({ x, y }: Rect, step: number, seed: number, density: number): (Cell & { variant: number })[] {
  return steps(x.from, x.to - step, step).flatMap((cx) =>
    steps(y.from, y.to - step, step)
      .filter((cy) => noise(cx, cy, seed) < density)
      .map((cy) => ({
        x: cx + noise(cx, cy, seed + 10) * step,
        y: cy + noise(cx, cy, seed + 20) * step,
        variant: Math.floor(noise(cx, cy, seed + 30) * 1000),
      })),
  );
}

/** In front of the building, and close enough to cover part of it. */
function hides({ x, y }: Cell, building: Prop): boolean {
  const { width, depth } = footprintOf(building);
  const center = { x: building.x + width / 2, y: building.y + depth / 2 };
  const ahead = x + y - (center.x + center.y);
  return ahead > 0 && ahead < BUILDING_REACH + TREE_REACH.up && Math.abs(x - y - (center.x - center.y)) < BUILDING_REACH + TREE_REACH.sideways;
}

function isNear(p: Cell, building: Prop): boolean {
  const { width, depth } = footprintOf(building);
  const margin = 0.7;
  return (
    p.x > building.x - margin && p.x < building.x + width + margin && p.y > building.y - margin && p.y < building.y + depth + margin
  );
}

export function footprintOf({ mirrored }: Prop): { width: number; depth: number } {
  const { width, depth } = BUILDING_SIZE;
  return mirrored ? { width: depth, depth: width } : { width, depth };
}

export function steps(from: number, to: number, step: number): number[] {
  return Array.from({ length: Math.max(0, Math.floor((to - from) / step) + 1) }, (_, i) => from + i * step);
}
