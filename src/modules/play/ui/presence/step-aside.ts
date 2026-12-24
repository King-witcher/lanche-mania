import { blockedCells, type CafeView, type Cell, cellKey, reachableCells, seatSpots } from "@/modules/cafe/client";
import { destinationOf } from "@/modules/social/client";
import type { ScenePerson } from "../scene/types";

/** The closest free tile for somebody standing where a piece was just put; null when nothing is in their way. */
export function stepAside({ size, items }: Pick<CafeView, "size" | "items">, person: Pick<ScenePerson, "path">): Cell | null {
  const spot = destinationOf(person);
  const blocked = blockedCells(items);
  if (!blocked.has(cellKey(spot))) return null;
  // Sitting is no mistake.
  if (seatSpots({ size, items }).some(({ cell }) => cellKey(cell) === cellKey(spot))) return null;
  const distance = ({ x, y }: Cell) => Math.abs(x - spot.x) + Math.abs(y - spot.y);
  return reachableCells({ size, blocked }).reduce<Cell | null>((best, cell) => (best && distance(best) <= distance(cell) ? best : cell), null);
}
