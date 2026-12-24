import { blockedCells, type Cell, cellKey, doorCell, type RoomView, reachableCells } from "@/modules/cafe/client";

type Room = Pick<RoomView, "size" | "items">;

/** Free floor people can walk to, the doorway left alone. */
export function floorOf({ size, items }: Room): Cell[] {
  const door = cellKey(doorCell(size));
  return reachableCells({ size, blocked: blockedCells(items) }).filter((cell) => cellKey(cell) !== door);
}

/** The scene looks from the corner where x and y are highest: what stands there covers the floor behind it. */
export function inSight(cells: readonly Cell[], { items }: Room): Cell[] {
  const blocked = blockedCells(items);
  return cells.filter(({ x, y }) => {
    const covers = (dx: number, dy: number) => blocked.has(cellKey({ x: x + dx, y: y + dy }));
    return !covers(1, 1) && !(covers(1, 0) && covers(0, 1));
  });
}
