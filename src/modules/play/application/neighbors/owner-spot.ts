import { blockedCells, type Cell, cellKey, orthogonalNeighbors, type RoomView } from "@/modules/cafe/client";
import { stableRoll } from "@/shared/kernel";
import { floorOf, inSight } from "./floor-in-sight";

/** What an owner keeps an eye on: the kitchen and who is eating. Not the counters: waiters stand there. */
const CARED_FOR: readonly string[] = ["stove", "table", "chair"];

/**
 * Where the owner stands while nobody plays them (GDD §12). Always the same
 * tile: a walk would look like they are playing right now. Nothing is saved,
 * it comes out of the room. Null when there is no floor to stand on.
 */
export function ownerSpot(cafe: Pick<RoomView, "size" | "items">, ownerId: string): Cell | null {
  const spots = spotsIn(cafe);
  return spots[Math.floor(stableRoll(ownerId) * spots.length)] ?? null;
}

/** Beside the stoves and the tables, where the visitor can see them; anywhere else when there is no such place. */
function spotsIn(cafe: Pick<RoomView, "size" | "items">): Cell[] {
  const floor = floorOf(cafe);
  const visible = inSight(floor, cafe);
  const besideAny = (kinds: readonly string[]) => {
    const pieces = blockedCells(cafe.items.filter(({ kind }) => kinds.includes(kind)));
    return (cell: Cell) => orthogonalNeighbors(cell).some((next) => pieces.has(cellKey(next)));
  };
  const isCaredFor = besideAny(CARED_FOR);
  const isForWaiters = besideAny(["counter"]);
  const beside = visible.filter((cell) => isCaredFor(cell) && !isForWaiters(cell));
  return [beside, visible, floor].find((cells) => cells.length > 0) ?? [];
}
