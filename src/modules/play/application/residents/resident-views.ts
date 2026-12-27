import { CITY_LOTS, RESIDENTS, RESIDENTS_AHEAD, RESIDENTS_IN_CITY } from "@/modules/catalog";
import type { NeighborView } from "../contracts/snapshot";
import { residentsArrived } from "../../domain/resident-arrivals";

/** The residents who already moved in, as neighbors of a player of this level (GDD §12). The latest comes first, and only the latest stand in the city. */
export function residentNeighbors(playerLevel: number): NeighborView[] {
  const latestFirst = residentsArrived(RESIDENTS, playerLevel, RESIDENTS_AHEAD).reverse();
  return latestFirst.map((resident, i) => ({
    id: resident.key,
    username: resident.key,
    displayName: resident.ownerName,
    avatarKey: resident.avatarKey,
    cafeName: resident.cafeName,
    level: resident.level,
    favorite: false,
    // Their lots come after the ones of the players.
    cityLot: i < RESIDENTS_IN_CITY ? CITY_LOTS + resident.address : null,
    isResident: true,
  }));
}
