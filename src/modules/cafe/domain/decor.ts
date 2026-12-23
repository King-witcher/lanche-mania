import { requireFurniture } from "./furniture";
import { matchPoints } from "./matching";
import { AVERAGED_KINDS, EQUAL_DECOR_LIMIT, type RoomPieces } from "./room-pieces";
import { requireSurface } from "./surfaces";

/**
 * Looks of the room in points (GDD §6): what the pieces are worth by themselves
 * plus what they add by matching. Always a whole number, the same on the screen
 * and in the rules. The dining module turns it into customers.
 */
export const decorScore = (room: RoomPieces): number => piecePoints(room) + matchPoints(room);

/** The average of each averaged kind, plus the decor, the wall pieces and the door in use. */
export function piecePoints({ items, doorKey }: RoomPieces): number {
  const door = requireSurface(doorKey);
  const pieces = items.map(({ furnitureKey }) => requireFurniture(furnitureKey));
  const averages = AVERAGED_KINDS.map((kind) => {
    const scores = pieces.filter((piece) => piece.kind === kind).map((piece) => piece.decorScore);
    return scores.length > 0 ? sum(scores) / scores.length : 0;
  });
  const copies = new Map<string, number>();
  const decor = pieces.flatMap((piece) => {
    if (AVERAGED_KINDS.includes(piece.kind)) return [];
    const count = (copies.get(piece.key) ?? 0) + 1;
    copies.set(piece.key, count);
    return count <= EQUAL_DECOR_LIMIT ? [piece.decorScore] : [];
  });
  return Math.round(sum(averages)) + sum(decor) + (door.kind === "door" ? door.decorScore : 0);
}

const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);
