import { TILE_WIDTH, tileToWorld, type Cell, type Point } from "../iso";

/**
 * The hole in the wall, in tiles along the door's cell. The art in
 * public/sprites/door was cut for these measures.
 */
const OPENING = { from: 0.06, to: 0.94 };
export const OPENING_WIDTH = OPENING.to - OPENING.from;
/** Taller than any customer: they are up to 66 px. */
export const OPENING_HEIGHT = 74;
export const FRAME = { height: OPENING_HEIGHT + 13, side: 0.19 };

/** Ends of the opening on the wall line: `far` (top-right) has the hinges, `near` the handle. */
export function openingEnds(door: Cell): { near: Cell; far: Cell } {
  return { near: { x: 0, y: door.y + OPENING.to }, far: { x: 0, y: door.y + OPENING.from } };
}

/** Whether a world point is over the door as it stands on the left wall, frame included. */
export function isOnDoor(point: Point, door: Cell): boolean {
  const along = -point.x / (TILE_WIDTH / 2);
  const height = tileToWorld(0, along).y - point.y;
  const { near, far } = openingEnds(door);
  return along >= far.y - FRAME.side && along <= near.y + FRAME.side && height >= 0 && height <= FRAME.height;
}

/** Where someone inside stands to open it: right out of the leaf's reach. As a cell, walkers aim half a tile past it. */
export const handleSpot = (door: Cell): Cell => ({ x: 0.5, y: door.y });

/** Whether someone inside is out of the way of the closing leaf. */
export const isClearOfDoor = (pos: Point, door: Cell) => pos.x >= 1 || (pos.x >= 0 && Math.floor(pos.y) !== door.y);

const LEAF_THICKNESS = 0.07;
/** Almost flat against its own hinge line, into the room. */
const MAX_SWING = 1.5;

export type Leaf = {
  /** Bottom corners of the face turned to the viewer. */
  hinge: Point;
  free: Point;
  /** Bottom corners of the opposite face. */
  backHinge: Point;
  backFree: Point;
  /** Past this the viewer sees the side that faced the street. */
  showsOutside: boolean;
};

/** The leaf on the floor, in world px, as it turns on its hinges into the room. `openness`: 0 closed, 1 open. */
export function leafAt(door: Cell, openness: number): Leaf {
  const angle = openness * MAX_SWING;
  const { far } = openingEnds(door);
  const along = { x: Math.sin(angle) * OPENING_WIDTH, y: Math.cos(angle) * OPENING_WIDTH };
  const through = { x: -Math.cos(angle) * LEAF_THICKNESS, y: Math.sin(angle) * LEAF_THICKNESS };
  const inner = { hinge: tileToWorld(far.x, far.y), free: tileToWorld(far.x + along.x, far.y + along.y) };
  const outer = {
    hinge: tileToWorld(far.x + through.x, far.y + through.y),
    free: tileToWorld(far.x + along.x + through.x, far.y + along.y + through.y),
  };
  const showsOutside = angle > Math.PI / 4;
  const [front, back] = showsOutside ? [outer, inner] : [inner, outer];
  return { ...front, backHinge: back.hinge, backFree: back.free, showsOutside };
}
