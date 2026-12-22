import type { FurnitureKind, Rotation } from "@/modules/catalog";

/**
 * Where the bot puts everything, for each café size. Pure geometry, so the same
 * café always gets the same room: stoves and counters along the back wall, a
 * hallway in front of them and, below it, tables with 4 chairs in rows.
 *
 *   x: 0        1..3    4        5..7    8
 *      hallway  block   hallway  block   hallway
 *
 * Row 1 and, from it down, column 0 (the door is on it) stay free, and so does the column to the
 * right of each block: that is how the waiters reach every chair (GDD §6).
 */
export type Spot = { x: number; y: number; rotation: Rotation };

export type FloorPlan = Record<Exclude<FurnitureKind, "wall_decor">, readonly Spot[]>;

const SEATS_PER_BLOCK = 4;
const BLOCK_WIDTH = 4; // 3 tiles + the hallway on its right
const BLOCK_DEPTH = 3;
const FIRST_BLOCK = { x: 1, y: 2 };
const COUNTER_COLUMNS = [3, 4, 5, 6];
/** Counters the plan has room for. */
export const MAX_COUNTERS = COUNTER_COLUMNS.length;

const blocksAcross = (size: number) => Math.floor((size - FIRST_BLOCK.x) / BLOCK_WIDTH);
const blocksDown = (size: number) => Math.floor((size - FIRST_BLOCK.y) / BLOCK_DEPTH);

export function seatCapacity(size: number): number {
  return blocksAcross(size) * blocksDown(size) * SEATS_PER_BLOCK;
}

/** The room with space kept for `seats`; the spots of each kind are filled in order. */
export function floorPlan(size: number, seats: number): FloorPlan {
  const across = blocksAcross(size);
  const blocks = Array.from({ length: Math.ceil(Math.min(seats, seatCapacity(size)) / SEATS_PER_BLOCK) }, (_, i) => ({
    x: FIRST_BLOCK.x + BLOCK_WIDTH * (i % across),
    y: FIRST_BLOCK.y + BLOCK_DEPTH * Math.floor(i / across),
  }));
  const isHall = (x: number, y: number) =>
    blocks.some((b) => x >= b.x && x < b.x + BLOCK_WIDTH && y >= b.y && y < b.y + BLOCK_DEPTH);
  const isFree = (x: number, y: number) =>
    y === 0 ? !COUNTER_COLUMNS.includes(x) : x > 0 && y > 1 && !isHall(x, y);

  // Back wall first, then the columns farthest from the door. Decor comes from the
  // other end of the same list, so the two only meet when the room is full.
  const tiles = Array.from({ length: size * size }, (_, i) => ({ x: i % size, y: Math.floor(i / size) }));
  const spare = tiles
    .filter(({ x, y }) => isFree(x, y))
    .sort((a, b) => Number(a.y > 0) - Number(b.y > 0) || (a.y === 0 ? a.x - b.x : b.x - a.x || a.y - b.y))
    .map((tile): Spot => ({ ...tile, rotation: 0 }));

  return {
    table: blocks.map(({ x, y }) => ({ x: x + 1, y: y + 1, rotation: 0 })),
    chair: blocks.flatMap(chairsAround),
    counter: COUNTER_COLUMNS.map((x) => ({ x, y: 0, rotation: 0 })),
    stove: spare,
    decor: spare.toReversed(),
  };
}

/** Each one faces the table in the middle of the block. */
function chairsAround({ x, y }: { x: number; y: number }): Spot[] {
  return [
    { x, y: y + 1, rotation: 90 },
    { x: x + 2, y: y + 1, rotation: 270 },
    { x: x + 1, y, rotation: 0 },
    { x: x + 1, y: y + 2, rotation: 180 },
  ];
}
