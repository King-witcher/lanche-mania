import type { Rotation } from "@/modules/catalog";
import { requireFurniture } from "./furniture";
import { isInside, occupiedCells } from "./grid";
import type { Cell, Layout, PlacedItem } from "./types";
import { blockedCells, cellsBeside } from "./walking";

/**
 * Seats (GDD §6). A chair is a seat when it faces a table it touches and
 * the waiter can walk from a counter to a free tile next to the chair or to
 * that table. Chairs, tables and every other piece of furniture block the way.
 */

/** Where a chair faces (the scene draws its back on the other side). */
export const FACING: Record<Rotation, Cell> = {
  0: { x: 0, y: 1 },
  90: { x: 1, y: 0 },
  180: { x: 0, y: -1 },
  270: { x: -1, y: 0 },
};

export type SeatProblem = "no_table" | "not_facing" | "no_access";

export type ChairSeat =
  | { chairId: string; seat: true; tableId: string; tableCell: Cell; serviceCell: Cell }
  | { chairId: string; seat: false; problem: SeatProblem };

export type Seating = {
  /** Every chair of the layout, by id. */
  chairs: ReadonlyMap<string, ChairSeat>;
};

const cellId = (cell: Cell) => `${cell.x},${cell.y}`;
const shift = (cell: Cell, step: Cell): Cell => ({ x: cell.x + step.x, y: cell.y + step.y });
const STEPS = Object.values(FACING);
const neighbors = (cell: Cell) => STEPS.map((step) => shift(cell, step));

export function seating({ size, items }: Layout): Seating {
  const itemAt = new Map<string, PlacedItem>();
  for (const item of items) for (const cell of occupiedCells(item)) itemAt.set(cellId(cell), item);
  const kindOf = (item: PlacedItem) => requireFurniture(item.furnitureKey).kind;
  const isFree = (cell: Cell) => isInside(cell, size) && !itemAt.has(cellId(cell));
  const reachable = reachableFromCounters(items, kindOf, isFree);
  const firstReachable = (cells: Cell[]) => cells.flatMap(neighbors).find((cell) => reachable.has(cellId(cell)));

  const chairs = new Map<string, ChairSeat>();
  for (const chair of items.filter((item) => kindOf(item) === "chair")) {
    const chairCells = occupiedCells(chair);
    const tableAt = (cell: Cell) => {
      const item = itemAt.get(cellId(cell));
      return item && kindOf(item) === "table" ? item : undefined;
    };
    const tableCell = chairCells.map((cell) => shift(cell, FACING[chair.rotation])).find(tableAt);
    const table = tableCell && tableAt(tableCell);

    if (!table || !tableCell) {
      const touchesTable = chairCells.flatMap(neighbors).some(tableAt);
      chairs.set(chair.id, { chairId: chair.id, seat: false, problem: touchesTable ? "not_facing" : "no_table" });
      continue;
    }
    // Served from beside the chair when possible, otherwise from beside the table.
    const serviceCell = firstReachable(chairCells) ?? firstReachable(occupiedCells(table));
    if (!serviceCell) {
      chairs.set(chair.id, { chairId: chair.id, seat: false, problem: "no_access" });
      continue;
    }
    chairs.set(chair.id, { chairId: chair.id, seat: true, tableId: table.id, tableCell, serviceCell });
  }
  return { chairs };
}

export function countSeats(layout: Layout): number {
  return [...seating(layout).chairs.values()].filter((chair) => chair.seat).length;
}

/** `cell` is the chair's tile, where the person sits. */
export type SeatSpot = { chairId: string; tableId: string; cell: Cell };

export function seatSpots(layout: Layout): SeatSpot[] {
  const { chairs } = seating(layout);
  return layout.items.flatMap((item) => {
    const chair = chairs.get(item.id);
    return chair?.seat ? [{ chairId: item.id, tableId: chair.tableId, cell: occupiedCells(item)[0] }] : [];
  });
}

/** Where a person stands to use a piece: next to it or, at a table, next to its chairs, which may close every side of it. */
export function cellsAround(layout: Layout, item: PlacedItem): Cell[] {
  const room = { size: layout.size, blocked: blockedCells(layout.items) };
  const chairIds = new Set(seatSpots(layout).flatMap(({ chairId, tableId }) => (tableId === item.id ? [chairId] : [])));
  return [item, ...layout.items.filter(({ id }) => chairIds.has(id))].flatMap((piece) => cellsBeside(room, piece));
}

/** Free tiles a waiter reaches walking from any counter (breadth-first). */
function reachableFromCounters(
  items: readonly PlacedItem[],
  kindOf: (item: PlacedItem) => string,
  isFree: (cell: Cell) => boolean,
): Set<string> {
  const queue = items
    .filter((item) => kindOf(item) === "counter")
    .flatMap((counter) => occupiedCells(counter).flatMap(neighbors))
    .filter(isFree);
  const seen = new Set(queue.map(cellId));
  for (let head = 0; head < queue.length; head++) {
    for (const next of neighbors(queue[head])) {
      if (seen.has(cellId(next)) || !isFree(next)) continue;
      seen.add(cellId(next));
      queue.push(next);
    }
  }
  return seen;
}
