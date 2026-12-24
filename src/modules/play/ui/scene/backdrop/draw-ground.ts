import type { Graphics } from "pixi.js";
import { shade } from "../colors";
import { areaPolygon, tileToWorld } from "../iso";
import {
  APRON, CROSSING, isPointInView, pickupCurb, SIDEWALK, shrink, SLAB, type Block, type City, type Rect, type Span,
} from "./city-plan";
import { steps } from "./city-props";
import { BACKDROP_COLORS as C } from "./colors";

const SLAB_HEIGHT = 9;
const CURB = 0.16;

/** Everything flat. The canvas itself has the color of the asphalt; blocks are laid on it. */
export function drawGround(g: Graphics, city: City): void {
  g.clear();
  for (const block of city.blocks) drawBlock(g, block, city);
  drawRoadPaint(g, city);
}

/** The floor's thickness and shadow: the room rests on the pavement. */
export function drawFoundation(g: Graphics, size: number): void {
  g.clear();
  g.poly(areaPolygon(0.2, 0.2, size + 0.45, size + 0.45)).fill({ color: C.shadow, alpha: 0.16 });
  const left = tileToWorld(0, size);
  const front = tileToWorld(size, size);
  const right = tileToWorld(size, 0);
  const h = SLAB_HEIGHT;
  g.poly([left.x, left.y, front.x, front.y, front.x, front.y + h, left.x, left.y + h]).fill(C.slab);
  g.poly([front.x, front.y, right.x, right.y, right.x, right.y + h, front.x, front.y + h]).fill(shade(C.slab, 0.88));
}

/** Under the neighbors' cafés: the ones on a lawn get paving of their own. */
export function drawYards(g: Graphics, yards: readonly Rect[]): void {
  g.clear();
  for (const yard of yards) fillRect(g, yard, C.sidewalk);
}

function drawBlock(g: Graphics, { area, kind }: Block, { size, doorY }: City): void {
  fillRect(g, shrink(area, -CURB), C.curb);
  fillRect(g, area, C.sidewalk);
  drawSeams(g, area);
  const lot = shrink(area, SIDEWALK);
  if (kind === "buildings") return drawLawn(g, lot);
  if (kind === "park") return drawPark(g, lot);
  // The garden is an L along the two sides of the room we see from outside: all the ground still to be built on.
  const edge = size + APRON;
  drawLawn(g, { x: { from: edge, to: lot.x.to }, y: { from: 0, to: lot.y.to } });
  drawLawn(g, { x: { from: 0, to: edge }, y: { from: edge, to: lot.y.to } });
  fillRect(g, { x: { from: area.x.from - CURB, to: area.x.from + CURB * 0.6 }, y: pickupCurb(doorY) }, C.stopCurb);
}

function drawLawn(g: Graphics, lot: Rect): void {
  fillRect(g, lot, C.lawn);
  // Stripes sit on the same lines everywhere, so neighboring lawns match.
  for (const y of steps(Math.floor(lot.y.from / 4) * 4, lot.y.to, 4)) {
    const stripe = { from: Math.max(y, lot.y.from), to: Math.min(y + 2, lot.y.to) };
    if (stripe.to > stripe.from) fillRect(g, { x: lot.x, y: stripe }, C.lawnStripe);
  }
}

/** Four lawns; the paving left between them makes the paths. */
function drawPark(g: Graphics, lot: Rect): void {
  const x = (lot.x.from + lot.x.to) / 2;
  const y = (lot.y.from + lot.y.to) / 2;
  const halves = (span: Span, middle: number): Span[] => [
    { from: span.from, to: middle - SLAB / 2 },
    { from: middle + SLAB / 2, to: span.to },
  ];
  for (const half of halves(lot.x, x)) for (const other of halves(lot.y, y)) drawLawn(g, { x: half, y: other });
  const center = tileToWorld(x, y);
  g.ellipse(center.x, center.y, 168, 84).fill(C.sidewalk).stroke({ width: 2, color: C.sidewalkSeam });
}

function drawSeams(g: Graphics, { x, y }: Rect): void {
  const line = (x1: number, y1: number, x2: number, y2: number) => {
    const a = tileToWorld(x1, y1);
    const b = tileToWorld(x2, y2);
    g.moveTo(a.x, a.y).lineTo(b.x, b.y);
  };
  for (const at of steps(x.from + SLAB, x.to - SLAB, SLAB)) line(at, y.from, at, y.to);
  for (const at of steps(y.from + SLAB, y.to - SLAB, SLAB)) line(x.from, at, x.to, at);
  g.stroke({ width: 1, color: C.sidewalkSeam });
}

function drawRoadPaint(g: Graphics, city: City): void {
  for (const road of city.roads.x) paintRoad(road, city.roads.y, (across, along) => paint(g, city, { x: across, y: along }));
  for (const road of city.roads.y) paintRoad(road, city.roads.x, (across, along) => paint(g, city, { x: along, y: across }));
}

/** Center dashes between intersections and a zebra crossing on each side of them. */
function paintRoad(road: Span, crossed: readonly Span[], mark: (across: Span, along: Span) => void): void {
  const middle = (road.from + road.to) / 2;
  const reach = CROSSING.offset + CROSSING.length;
  crossed.forEach((other, i) => {
    for (const from of [other.from - reach, other.to + CROSSING.offset]) {
      for (const at of steps(road.from + 0.3, road.to - 0.5, 0.62)) mark({ from: at, to: at + 0.34 }, { from, to: from + CROSSING.length });
    }
    const next = crossed[i + 1];
    if (!next) return;
    for (const at of steps(other.to + reach + 0.7, next.from - reach - 1.4, 2.4)) {
      mark({ from: middle - 0.06, to: middle + 0.06 }, { from: at, to: at + 1.2 });
    }
  });
}

function paint(g: Graphics, { view }: City, area: Rect): void {
  if (isPointInView({ x: area.x.from, y: area.y.from }, view, 60)) fillRect(g, area, C.roadPaint);
}

function fillRect(g: Graphics, { x, y }: Rect, color: number): void {
  g.poly(areaPolygon(x.from, y.from, x.to - x.from, y.to - y.from)).fill(color);
}
