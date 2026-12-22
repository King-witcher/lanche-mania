import { findFurniture } from "@/modules/catalog";
import { occupiedCells, type PlacedItemView } from "@/modules/cafe/client";
import { cellKey, isInsideGrid, type Cell } from "../iso";
import { orthogonalNeighbors } from "./pathfinding";

/**
 * A chair touching a table, and the free cell a waiter stands on to serve it.
 * `tableHeight` (px) is where a plate rests on the table.
 */
export type Seat = { id: string; chair: Cell; table: Cell; tableHeight: number; serviceCell: Cell };

export type HallLayout = {
  size: number;
  blocked: ReadonlySet<string>;
  seats: Seat[];
  /** Free cells next to a counter: where waiters wait and pick up dishes. */
  waiterHomes: Cell[];
};

/** Derives where actors can walk, sit and wait from the placed furniture. */
export function hallLayout(size: number, items: readonly PlacedItemView[]): HallLayout {
  const known = items.filter((item) => findFurniture(item.furnitureKey));
  const cellsOf = (kind: PlacedItemView["kind"]) =>
    known.filter((item) => item.kind === kind).map((item) => ({ item, cells: occupiedCells(item) }));

  const blocked = new Set(known.flatMap((item) => occupiedCells(item).map(cellKey)));
  const tableHeights = new Map(
    cellsOf("table").flatMap(({ item, cells }) =>
      cells.map((cell) => [cellKey(cell), findFurniture(item.furnitureKey)?.visual.height ?? 0] as const),
    ),
  );
  const isFree = (cell: Cell) => isInsideGrid(cell, size) && !blocked.has(cellKey(cell));

  const seats: Seat[] = [];
  for (const { item, cells } of cellsOf("chair")) {
    const chair = cells[0];
    const table = orthogonalNeighbors(chair).find((n) => tableHeights.has(cellKey(n)));
    if (!table) continue;
    const serviceCell = orthogonalNeighbors(chair).find(isFree) ?? orthogonalNeighbors(table).find(isFree) ?? chair;
    seats.push({ id: item.id, chair, table, tableHeight: tableHeights.get(cellKey(table)) ?? 0, serviceCell });
  }

  const waiterHomes = cellsOf("counter")
    .flatMap(({ cells }) => cells.flatMap(orthogonalNeighbors))
    .filter(isFree);
  if (waiterHomes.length === 0) waiterHomes.push({ x: Math.floor(size / 2), y: Math.floor(size / 2) });

  return { size, blocked, seats, waiterHomes };
}
