import { orthogonalNeighbors, shortestPath } from "@/modules/cafe/client";
import { cellKey, isInsideGrid, type Cell } from "../iso";

export { orthogonalNeighbors };

/**
 * A way on the grid avoiding furniture. The start and goal may
 * be blocked (a chair is the goal of a customer). Returns the cells to walk
 * through, excluding `from`; a straight hop when there is no way around.
 */
export function findPath(from: Cell, to: Cell, size: number, blocked: ReadonlySet<string>): Cell[] {
  const goal = cellKey(to);
  const path = shortestPath(
    from,
    (cell) => cellKey(cell) === goal,
    (cell) => isInsideGrid(cell, size) && (!blocked.has(cellKey(cell)) || cellKey(cell) === goal),
  );
  return path?.slice(1) ?? [to];
}
