import { cellKey, isInsideGrid, type Cell } from "../iso";

const STEPS: readonly Cell[] = [
  { x: 1, y: 0 },
  { x: -1, y: 0 },
  { x: 0, y: 1 },
  { x: 0, y: -1 },
];

export function orthogonalNeighbors(cell: Cell): Cell[] {
  return STEPS.map((step) => ({ x: cell.x + step.x, y: cell.y + step.y }));
}

/**
 * Breadth-first path on the grid avoiding furniture. The start and goal may
 * be blocked (a chair is the goal of a customer). Returns the cells to walk
 * through, excluding `from`; a straight hop when there is no way around.
 */
export function findPath(from: Cell, to: Cell, size: number, blocked: ReadonlySet<string>): Cell[] {
  const goal = cellKey(to);
  const cameFrom = new Map<string, Cell | null>([[cellKey(from), null]]);
  const queue: Cell[] = [from];

  for (let head = 0; head < queue.length; head++) {
    const current = queue[head];
    if (cellKey(current) === goal) return unwind(cameFrom, current);
    for (const next of orthogonalNeighbors(current)) {
      const key = cellKey(next);
      if (cameFrom.has(key) || !isInsideGrid(next, size)) continue;
      if (blocked.has(key) && key !== goal) continue;
      cameFrom.set(key, current);
      queue.push(next);
    }
  }
  return [to];
}

function unwind(cameFrom: Map<string, Cell | null>, end: Cell): Cell[] {
  const path: Cell[] = [];
  for (let cell: Cell | null = end; cell; cell = cameFrom.get(cellKey(cell)) ?? null) path.push(cell);
  path.reverse();
  return path.slice(1);
}
