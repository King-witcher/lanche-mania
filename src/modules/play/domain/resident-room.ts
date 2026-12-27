import { findExpansion, findFurniture, type Resident } from "@/modules/catalog";
import { countSeats, type PlacedItemView, type RoomView } from "@/modules/cafe/client";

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
