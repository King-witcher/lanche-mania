import { cellKey, cellsAround, seatSpots } from "@/modules/cafe/client";
import type { Mess } from "@/modules/social";
import type { PlayContext } from "../pipeline/context";
import { floorOf, inSight } from "../../domain/floor-in-sight";

/** What a visitor can clean at this café now: floor in sight where they can walk to, and tables where people eat (GDD §12). */
export async function listMesses(host: PlayContext): Promise<Mess[]> {
  const cafe = await host.cafe.getRoomView(host.playerId);
  const floor = floorOf(cafe);
  const reachable = new Set(floor.map(cellKey));
  const eatenAt = new Set(seatSpots(cafe).map(({ tableId }) => tableId));
  const tableIds = cafe.items
    .filter((item) => eatenAt.has(item.id) && cellsAround(cafe, item).some((cell) => reachable.has(cellKey(cell))))
    .map(({ id }) => id);
  return host.social.listMesses({ hostId: host.playerId, spots: { floor: inSight(floor, cafe), tableIds }, now: host.now });
}
