import { decorScoreAt } from "@/modules/catalog";
import { completeSets } from "./decor-sets";
import { requireFurniture } from "./furniture";
import { AVERAGED_KINDS, equalLimitAt, type RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

/**
 * Looks of the room in points (GDD §6): the average of each averaged kind, plus
 * the decor and wall pieces, the floor, wall and door in use, and the complete
 * sets. Always a whole number, the same on the screen and in the rules. The
 * dining module turns it into customers.
 *
 * Swapping furniture, floor, wall or door for one with a higher score never takes
 * points: that is what lets the shop show the score alone. Taking decor away may
 * undo a set, and the pieces of an event follow the owner's level while it lasts and are worth almost nothing after it.
 */
export function decorScore(room: RoomPieces, nowMs: number, ownerLevel: number): number {
  const pieces = room.items.map(({ furnitureKey }) => requireFurniture(furnitureKey));
  const averages = AVERAGED_KINDS.map((kind) => {
    const scores = pieces.filter((piece) => piece.kind === kind).map((piece) => decorScoreAt(piece, nowMs, ownerLevel));
    return scores.length > 0 ? sum(scores) / scores.length : 0;
  });
  const copies = new Map<string, number>();
  const decor = pieces.flatMap((piece) => {
    if (AVERAGED_KINDS.includes(piece.kind)) return [];
    const count = (copies.get(piece.key) ?? 0) + 1;
    copies.set(piece.key, count);
    return count <= equalLimitAt(piece, nowMs) ? [decorScoreAt(piece, nowMs, ownerLevel)] : [];
  });
  const surfaces = [room.floorKey, room.wallKey, room.doorKey].map((key) => decorScoreAt(requireSurface(key), nowMs, ownerLevel));
  const sets = completeSets(room).map(({ points }) => points);
  return Math.round(sum(averages)) + sum(decor) + sum(surfaces) + sum(sets);
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
