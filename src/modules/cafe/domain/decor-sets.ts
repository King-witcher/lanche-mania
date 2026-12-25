import { DECOR_SETS, type DecorSet } from "@/modules/catalog";
import type { RoomPieces } from "./room-pieces";

/** The sets with every piece in the room. Each is there once, however many copies there are. */
export function completeSets({ items }: Pick<RoomPieces, "items">): DecorSet[] {
  const inRoom = new Set(items.map(({ furnitureKey }) => furnitureKey));
  return DECOR_SETS.filter(({ pieces }) => pieces.every((key) => inRoom.has(key)));
}
