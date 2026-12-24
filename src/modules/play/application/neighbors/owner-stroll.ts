import { blockedCells, type Cell, cellKey, orthogonalNeighbors, type RoomView, walkPath } from "@/modules/cafe/client";
import type { Stroll } from "@/modules/social/client";
import { stableRoll } from "@/shared/kernel";
import { floorOf, inSight } from "./floor-in-sight";

/** From one walk to the next. Longer than it takes to cross the biggest room. */
export const OWNER_STAYS_MS = 15_000;

/** What an owner keeps an eye on: the kitchen and who is eating. Not the counters: waiters stand there. */
const CARED_FOR: readonly string[] = ["stove", "table", "chair"];

/**
 * The owner looking after their café while nobody plays them (GDD §12). Nothing
 * is saved: where they are comes out of the clock, so everybody there sees the
 * same. Null when the room has no floor to stand on.
 */
export function ownerStroll(cafe: Pick<RoomView, "size" | "items">, ownerId: string, nowMs: number): Stroll | null {
  const spots = spotsIn(cafe);
  if (spots.length === 0) return null;
  // Owners do not all set off at the same instant.
  const lead = Math.floor(stableRoll(ownerId) * OWNER_STAYS_MS);
  const turn = Math.floor((nowMs + lead) / OWNER_STAYS_MS);
  const spotAt = (n: number) => spots[Math.floor(stableRoll(`${ownerId}|${n}`) * spots.length)];
  const path = walkPath({ size: cafe.size, blocked: blockedCells(cafe.items) }, spotAt(turn - 1), [spotAt(turn)]);
  return path && { path, startedAt: turn * OWNER_STAYS_MS - lead };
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
