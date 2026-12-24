import { findFurniture } from "@/modules/catalog";
import { occupiedCells, seating, type PlacedItemView } from "@/modules/cafe/client";
import { cellKey, isInsideGrid, tileToWorld, zIndexAt, type Cell, type Point } from "../iso";
import { orthogonalNeighbors } from "./pathfinding";

/**
 * A seat (a chair facing a reachable table), and the free cell a waiter stands on to serve it.
 * `table` is the tile of the table it faces; `tableHeight` (px) is where a plate rests on the table.
 */
export type Seat = { id: string; chair: Cell; tableId: string; table: Cell; tableHeight: number; serviceCell: Cell };

export type HallLayout = {
  size: number;
  blocked: ReadonlySet<string>;
  seats: Seat[];
  /** Free cells next to a counter: where waiters wait and pick up dishes. */
  waiterHomes: Cell[];
};

/** How far off the floor somebody sits, in px. */
export const SEATED_LIFT = 6;
/** Small enough for four on a table. */
export const PLATE_WIDTH = 16;
/** How far from the middle of the table a plate rests, in tiles: four fit without covering each other. */
const PLATE_REACH = 0.32;

/** Where the plate of a seat rests: on its table, on that chair's side. The closer to the viewer, the more in front. */
export function plateSpot({ chair, table, tableHeight }: Pick<Seat, "chair" | "table" | "tableHeight">): Point & { zIndex: number } {
  const side = { x: chair.x - table.x, y: chair.y - table.y };
  const { x, y } = tileToWorld(table.x + 0.5 + side.x * PLATE_REACH, table.y + 0.5 + side.y * PLATE_REACH);
  return { x, y: y - tableHeight, zIndex: zIndexAt(table.x, table.y) + 6 + (side.x + side.y) * 0.1 };
}

/** Sitting there, we see their face: the table is on the side closer to us. */
export const facesViewer = ({ chair, table }: Pick<Seat, "chair" | "table">): boolean => table.x >= chair.x && table.y >= chair.y;

/** Derives where actors can walk, sit and wait from the placed furniture. */
export function hallLayout(size: number, items: readonly PlacedItemView[]): HallLayout {
  const known = items.filter((item) => findFurniture(item.furnitureKey));
  const cellsOf = (kind: PlacedItemView["kind"]) =>
    known.filter((item) => item.kind === kind).map((item) => ({ item, cells: occupiedCells(item) }));

  const blocked = new Set(known.flatMap((item) => occupiedCells(item).map(cellKey)));
  const isFree = (cell: Cell) => isInsideGrid(cell, size) && !blocked.has(cellKey(cell));

  // Same seats the server counts: chairs facing a table the waiter can reach.
  const tableHeight = (id: string) => {
    const table = known.find((item) => item.id === id);
    return (table && findFurniture(table.furnitureKey)?.visual.height) ?? 0;
  };
  const seats: Seat[] = [];
  for (const status of seating({ size, items: known }).chairs.values()) {
    if (!status.seat) continue;
    const chair = known.find((item) => item.id === status.chairId);
    if (!chair) continue;
    seats.push({
      id: status.chairId,
      chair: occupiedCells(chair)[0],
      tableId: status.tableId,
      table: status.tableCell,
      tableHeight: tableHeight(status.tableId),
      serviceCell: status.serviceCell,
    });
  }

  // A cell between two counters counts once: each home is for one waiter.
  const byCounter = cellsOf("counter")
    .flatMap(({ cells }) => cells.flatMap(orthogonalNeighbors))
    .filter(isFree);
  const waiterHomes = [...new Map(byCounter.map((cell) => [cellKey(cell), cell])).values()];
  if (waiterHomes.length === 0) waiterHomes.push({ x: Math.floor(size / 2), y: Math.floor(size / 2) });

  return { size, blocked, seats, waiterHomes };
}
