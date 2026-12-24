import { CITY_LOTS, findExpansion, findFurniture, RESIDENTS, RESIDENTS_IN_CITY, type Resident } from "@/modules/catalog";
import { countSeats, type PlacedItemView, type RoomView } from "@/modules/cafe/client";
import type { NeighborView } from "../snapshot";
import { residentsInCity } from "./residents-in-city";

/** Every resident as a neighbor of a player of this level (GDD §12). */
export function residentNeighbors(playerLevel: number): NeighborView[] {
  const inCity = new Set(residentsInCity(RESIDENTS, playerLevel, RESIDENTS_IN_CITY));
  return RESIDENTS.map((resident) => ({
    id: resident.key,
    username: resident.key,
    displayName: resident.ownerName,
    avatarKey: resident.avatarKey,
    cafeName: resident.cafeName,
    level: resident.level,
    favorite: false,
    // Their lots come after the ones of the players.
    cityLot: inCity.has(resident) ? CITY_LOTS + resident.address : null,
    isResident: true,
  }));
}

/** The room as if it had been read from the database. */
export function residentRoom(resident: Resident): RoomView {
  const size = findExpansion(resident.expansionTier)?.size ?? 0;
  const items = resident.pieces.flatMap(({ key, x, y, rotation }, i): PlacedItemView[] => {
    const kind = findFurniture(key)?.kind;
    return kind ? [{ id: `${resident.key}-${i}`, furnitureKey: key, kind, x, y, rotation }] : [];
  });
  return {
    name: resident.cafeName,
    tier: resident.expansionTier,
    size,
    comfortLevel: resident.comfortLevel,
    floorKey: resident.floorKey,
    wallKey: resident.wallKey,
    doorKey: resident.doorKey,
    ownedSurfaceKeys: [],
    items,
    stored: [],
    seats: countSeats({ size, items }),
  };
}
