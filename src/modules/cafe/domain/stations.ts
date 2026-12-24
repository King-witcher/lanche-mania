import { requireFurniture } from "./furniture";
import type { RoomPieces } from "./room-pieces";

/** The counters of the room with a station (GDD §6): how many more seats each gives the waiter who uses it. */
export function stationsIn({ items }: Pick<RoomPieces, "items">): number[] {
  return items.flatMap(({ furnitureKey }) => requireFurniture(furnitureKey).stationSeats ?? []);
}
