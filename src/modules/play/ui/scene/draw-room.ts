import type { Graphics } from "pixi.js";
import { doorCell } from "@/modules/cafe/client";
import type { PaintSurface } from "@/modules/catalog";
import { shade } from "./colors";
import { OPENING_HEIGHT, openingEnds } from "./door/door-shape";
import { areaPolygon, tileToWorld, type Point } from "./iso";

export const WALL_HEIGHT = 96;
const BASEBOARD = 10;
/** The left wall is in the shade. */
export const LEFT_WALL_SHADE = 0.88;

export type RoomSpec = { size: number; floor: PaintSurface; wall: PaintSurface };

export function drawRoom(g: Graphics, room: RoomSpec): void {
  g.clear();
  drawFloor(g, room);
  drawWalls(g, room);
}

function drawFloor(g: Graphics, { size, floor }: RoomSpec): void {
  for (let x = 0; x < size; x++) {
    for (let y = 0; y < size; y++) {
      const color = (x + y) % 2 === 0 ? floor.visual.color : floor.visual.accent;
      g.poly(areaPolygon(x, y)).fill(color);
    }
  }
  g.poly(areaPolygon(0, 0, size, size)).stroke({ width: 2, color: shade(floor.visual.accent, 0.7) });
}

function drawWalls(g: Graphics, { size, wall }: RoomSpec): void {
  const origin = tileToWorld(0, 0);
  const rightEnd = tileToWorld(size, 0);
  const leftEnd = tileToWorld(0, size);
  wallQuad(g, origin, rightEnd, WALL_HEIGHT, wall.visual.color);
  wallQuad(g, origin, rightEnd, BASEBOARD, wall.visual.accent);
  drawDoorWall(g, size, wall);

  const seam = { width: 1, color: shade(wall.visual.accent, 0.85), alpha: 0.6 };
  for (let i = 1; i < size; i++) {
    const right = tileToWorld(i, 0);
    const left = tileToWorld(0, i);
    g.moveTo(right.x, right.y).lineTo(right.x, right.y - WALL_HEIGHT).stroke(seam);
    g.moveTo(left.x, left.y).lineTo(left.x, left.y - WALL_HEIGHT).stroke(seam);
  }
  g.moveTo(leftEnd.x, leftEnd.y - WALL_HEIGHT)
    .lineTo(origin.x, origin.y - WALL_HEIGHT)
    .lineTo(rightEnd.x, rightEnd.y - WALL_HEIGHT)
    .stroke({ width: 3, color: shade(wall.visual.accent, 0.7) });
}

/** The left wall and its baseboard, with a hole where the door is: whoever is outside shows through it. */
function drawDoorWall(g: Graphics, size: number, wall: PaintSurface): void {
  const { near, far } = openingEnds(doorCell(size));
  const leftEnd = tileToWorld(0, size);
  const nearFoot = tileToWorld(near.x, near.y);
  const farFoot = tileToWorld(far.x, far.y);
  const origin = tileToWorld(0, 0);
  const outline = [
    leftEnd, nearFoot, up(nearFoot, OPENING_HEIGHT), up(farFoot, OPENING_HEIGHT),
    farFoot, origin, up(origin, WALL_HEIGHT), up(leftEnd, WALL_HEIGHT),
  ];
  g.poly(outline.flatMap(({ x, y }) => [x, y])).fill(shade(wall.visual.color, LEFT_WALL_SHADE));
  const baseboard = shade(wall.visual.accent, LEFT_WALL_SHADE);
  wallQuad(g, leftEnd, nearFoot, BASEBOARD, baseboard);
  wallQuad(g, farFoot, origin, BASEBOARD, baseboard);
}

const up = ({ x, y }: Point, height: number): Point => ({ x, y: y - height });

/** A vertical wall segment standing on the floor line from `a` to `b`. */
function wallQuad(
  g: Graphics,
  a: { x: number; y: number },
  b: { x: number; y: number },
  height: number,
  color: number,
): void {
  g.poly([a.x, a.y, b.x, b.y, b.x, b.y - height, a.x, a.y - height]).fill(color);
}
