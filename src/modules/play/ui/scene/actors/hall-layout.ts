import { findFurniture } from "@/modules/catalog";
import { occupiedCells, seating, type PlacedItemView } from "@/modules/cafe/client";
import { cellKey, isInsideGrid, type Cell } from "../iso";
import { orthogonalNeighbors } from "./pathfinding";

/**
 * A seat (a chair facing a reachable table), and the free cell a waiter stands on to serve it.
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
