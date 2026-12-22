import { requireFurniture } from "./furniture";
import { occupiedCells } from "./grid";
import type { Cell, PlacedItem } from "./types";

const cellId = (cell: Cell) => `${cell.x},${cell.y}`;

function orthogonalNeighbors(cell: Cell): Cell[] {
  return [
    { x: cell.x + 1, y: cell.y },
    { x: cell.x - 1, y: cell.y },
    { x: cell.x, y: cell.y + 1 },
    { x: cell.x, y: cell.y - 1 },
  ];
}

const isKind = (kind: "table" | "chair") => (item: PlacedItem) =>
  requireFurniture(item.furnitureKey).kind === kind;

/**
 * A seat is a chair touching (not diagonally) any table. Each chair counts
 * once, even when it touches several tables.
 */
export function countSeats(items: readonly PlacedItem[]): number {
  const tableCells = new Set(items.filter(isKind("table")).flatMap((t) => occupiedCells(t).map(cellId)));

  return items
    .filter(isKind("chair"))
    .filter((chair) =>
      occupiedCells(chair).some((cell) =>
        orthogonalNeighbors(cell).some((n) => tableCells.has(cellId(n))),
      ),
    ).length;
}
