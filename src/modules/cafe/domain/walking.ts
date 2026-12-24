import { isInside, occupiedCells } from "./grid";
import type { Cell, PlacementCandidate } from "./types";
import { doorCell } from "./wall";

/**
 * Where a person can walk: the free floor and, through the door, a short
 * stretch of street in line with it (x < 0). The door's own tile always lets
 * people through, even with furniture on it.
 */
export type WalkableRoom = { size: number; blocked: ReadonlySet<string> };

/** How far the street goes: whoever comes in shows up here, on the sidewalk. */
const STREET_X = -3;

const STEPS: readonly Cell[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export const cellKey = (cell: Cell) => `${cell.x},${cell.y}`;
export const orthogonalNeighbors = (cell: Cell): Cell[] => STEPS.map((step) => ({ x: cell.x + step.x, y: cell.y + step.y }));

export function blockedCells(items: readonly PlacementCandidate[]): Set<string> {
  return new Set(items.flatMap((item) => occupiedCells(item).map(cellKey)));
}

/** Breadth first, one tile at a time, both ends included. `from` may be a tile nobody could step on. */
export function shortestPath(from: Cell, isGoal: (cell: Cell) => boolean, canStep: (cell: Cell) => boolean): Cell[] | null {
  const cameFrom = new Map<string, Cell | null>([[cellKey(from), null]]);
  const queue: Cell[] = [from];
  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (isGoal(current)) {
      const path: Cell[] = [];
      for (let cell: Cell | null = current; cell; cell = cameFrom.get(cellKey(cell)) ?? null) path.push(cell);
      return path.reverse();
    }
    for (const next of orthogonalNeighbors(current)) {
      if (cameFrom.has(cellKey(next)) || !canStep(next)) continue;
      cameFrom.set(cellKey(next), current);
      queue.push(next);
    }
  }
  return null;
}

/** The way to the closest goal, or null when furniture closes every way. */
export function walkPath(room: WalkableRoom, from: Cell, goals: readonly Cell[]): Cell[] | null {
  const canStep = steppable(room);
  const wanted = new Set(goals.filter(canStep).map(cellKey));
  return wanted.size > 0 ? shortestPath(from, (cell) => wanted.has(cellKey(cell)), canStep) : null;
}

/** The way to the closest of these chairs: only the last step goes onto furniture. */
export function sitPath(room: WalkableRoom, from: Cell, chairs: readonly Cell[]): Cell[] | null {
  const canStep = steppable(room);
  const wanted = new Set(chairs.map(cellKey));
  const isChair = (cell: Cell) => wanted.has(cellKey(cell));
  return shortestPath(from, isChair, (cell) => isChair(cell) || canStep(cell));
}

function steppable(room: WalkableRoom): (cell: Cell) => boolean {
  const door = doorCell(room.size);
  return (cell) => (cell.x <= 0 && cell.y === door.y ? cell.x >= STREET_X : isFree(room, cell));
}

export const isOnStreet = (cell: Cell) => cell.x < 0;
export const streetCell = (size: number): Cell => ({ x: STREET_X, y: doorCell(size).y });
/** Where visitors wait for a closed café: outside the door, far enough not to open it. */
export const doorstepCell = (size: number): Cell => ({ x: -2, y: doorCell(size).y });

/** Free tiles around the entrance, past the reach of the door's leaf; the door's own when there is none. */
export function entranceCells(room: WalkableRoom): Cell[] {
  const door = doorCell(room.size);
  const around = [1, 2].flatMap((x) => [0, -1, 1].map((dy) => ({ x, y: door.y + dy }))).filter((cell) => isFree(room, cell));
  return around.length > 0 ? around : [door];
}

/** Free tiles somebody coming in from the street can get to. */
export function reachableCells(room: WalkableRoom): Cell[] {
  const cells: Cell[] = [];
  // No goal: the search goes everywhere there is a way to.
  const note = (cell: Cell) => {
    if (isFree(room, cell)) cells.push(cell);
    return false;
  };
  shortestPath(streetCell(room.size), note, steppable(room));
  return cells;
}

/** Free tiles next to a piece, where a person stands to use it. */
export function cellsBeside(room: WalkableRoom, item: PlacementCandidate): Cell[] {
  return occupiedCells(item)
    .flatMap(orthogonalNeighbors)
    .filter((cell) => isFree(room, cell));
}

const isFree = ({ size, blocked }: WalkableRoom, cell: Cell) => isInside(cell, size) && !blocked.has(cellKey(cell));
