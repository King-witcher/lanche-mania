import { blockedCells, type Cell, cellKey, cellsAround, doorCell, reachableCells, seatSpots } from "@/modules/cafe/client";
import type { Mess } from "@/modules/social";
import type { PlayContext } from "../context";

/** What a visitor can clean at this café now: floor in sight where they can walk to, and tables where people eat (GDD §12). */
export async function listMesses(host: PlayContext): Promise<Mess[]> {
  const cafe = await host.cafe.getCafeView(host.playerId, host.now);
  const room = { size: cafe.size, blocked: blockedCells(cafe.items) };
  const door = cellKey(doorCell(cafe.size));
  const floor = reachableCells(room).filter((cell) => cellKey(cell) !== door);
  const reachable = new Set(floor.map(cellKey));
  const eatenAt = new Set(seatSpots(cafe).map(({ tableId }) => tableId));
  const tableIds = cafe.items
    .filter((item) => eatenAt.has(item.id) && cellsAround(cafe, item).some((cell) => reachable.has(cellKey(cell))))
    .map(({ id }) => id);
  const inSight = floor.filter((cell) => !isBehindFurniture(cell, room.blocked));
  return host.social.listMesses({ hostId: host.playerId, spots: { floor: inSight, tableIds }, now: host.now });
}

/** The scene looks from the corner where x and y are highest: what stands there covers the floor behind it. */
function isBehindFurniture({ x, y }: Cell, blocked: ReadonlySet<string>): boolean {
  const covers = (dx: number, dy: number) => blocked.has(cellKey({ x: x + dx, y: y + dy }));
  return covers(1, 1) || (covers(1, 0) && covers(0, 1));
}
