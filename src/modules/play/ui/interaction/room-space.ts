import { isRoomFullOf, replacedBy, roomLimitOf, type CafeView } from "@/modules/cafe/client";
import { findFurniture } from "@/modules/catalog";
import { maxChairsFor } from "../../application/room-capacity";

/**
 * Whether one more of this piece goes in the room (GDD §8). `replace`: the room
 * is full, but it can take the place of another model.
 */
export type RoomSpace = { kind: "free" } | { kind: "replace" | "full"; limit: number };

export function roomSpaceFor({ items }: Pick<CafeView, "items">, furnitureKey: string, waiters: number): RoomSpace {
  const kind = findFurniture(furnitureKey)?.kind;
  if (!kind) return { kind: "free" };
  const maxChairs = maxChairsFor(waiters);
  const limit = roomLimitOf(kind, maxChairs);
  if (limit === null || !isRoomFullOf(items, kind, maxChairs)) return { kind: "free" };
  return { kind: items.some(({ x, y }) => replacedBy({ items }, { furnitureKey, x, y })) ? "replace" : "full", limit };
}
