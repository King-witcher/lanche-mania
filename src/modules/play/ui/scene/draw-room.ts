import type { Graphics } from "pixi.js";
import type { Surface } from "@/modules/catalog";
import { SCENE_COLORS, shade } from "./colors";
import { areaPolygon, tileToWorld, type Cell } from "./iso";

export const WALL_HEIGHT = 96;
const DOOR_HEIGHT = 64;
const BASEBOARD = 10;

export type RoomSpec = { size: number; floor: Surface; wall: Surface };

/** Customers come in through a door on the left back wall, near the front. */
export function doorCell(size: number): Cell {
  return { x: 0, y: Math.max(0, size - 2) };
}

export function drawRoom(g: Graphics, room: RoomSpec): void {
  g.clear();
  drawFloor(g, room);
  drawWalls(g, room);
  drawDoor(g, room.size);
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
  wallQuad(g, leftEnd, origin, WALL_HEIGHT, shade(wall.visual.color, 0.88));
  wallQuad(g, origin, rightEnd, BASEBOARD, wall.visual.accent);
  wallQuad(g, leftEnd, origin, BASEBOARD, shade(wall.visual.accent, 0.88));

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

function drawDoor(g: Graphics, size: number): void {
  const door = doorCell(size);
  const near = tileToWorld(0, door.y + 0.85);
  const far = tileToWorld(0, door.y + 0.15);
  wallQuad(g, near, far, DOOR_HEIGHT + 4, SCENE_COLORS.doorFrame);
  const inner = (p: { x: number; y: number }, towards: { x: number; y: number }) => ({
    x: p.x + (towards.x - p.x) * 0.08,
    y: p.y + (towards.y - p.y) * 0.08,
  });
  wallQuad(g, inner(near, far), inner(far, near), DOOR_HEIGHT, SCENE_COLORS.door);
  const knob = { x: far.x + (near.x - far.x) * 0.2, y: far.y + (near.y - far.y) * 0.2 - DOOR_HEIGHT / 2 };
  g.circle(knob.x, knob.y, 2.5).fill(SCENE_COLORS.selection);
}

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
