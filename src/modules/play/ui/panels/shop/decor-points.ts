import { AVERAGED_KINDS, EQUAL_DECOR_LIMIT, isPlainPiece, mainLine, type RoomPieces } from "@/modules/cafe/client";
import { findSurface, type Furniture, type FurnitureKind, type Surface } from "@/modules/catalog";

/**
 * What the shop says about the looks of a piece, by itself. Decor and doors add
 * their points as they are ("+3 pontos"); chairs and the like count by their
 * average, so they show their own score ("Decoração 8"), the same for everybody.
 * Points for matching depend on the whole room: the "clientes/h" card has them.
 */
export function decorPoints(piece: Furniture | Surface, room: RoomPieces): string | null {
  switch (piece.kind) {
    case "floor":
    case "wall":
      return null;
    case "door":
      return signedPoints(piece.decorScore - doorScore(room.doorKey));
    case "decor":
    case "wall_decor": {
      if (!hasEnough(piece, room)) return signedPoints(piece.decorScore);
      return `Você já tem ${copiesOf(piece, room)}: só ${EQUAL_DECOR_LIMIT} iguais contam`;
    }
    default:
      return `Decoração ${piece.decorScore}`;
  }
}

/** Of the line the room has the most of, unless it already has all the equal ones that count. Loose and plain pieces never match. */
export const matchesRoom = (piece: Furniture | Surface, room: RoomPieces): boolean =>
  piece.line !== null && !isPlainPiece(piece) && !hasEnough(piece, room) && piece.line === mainLine(room);

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;

const hasEnough = (piece: Furniture | Surface, room: RoomPieces): boolean =>
  (piece.kind === "decor" || piece.kind === "wall_decor") && copiesOf(piece, room) >= EQUAL_DECOR_LIMIT;

export const isAveraged = (kind: FurnitureKind): boolean => AVERAGED_KINDS.includes(kind);

export const pointsText = (points: number): string => `${points} ${points === 1 ? "ponto" : "pontos"}`;

const signedPoints = (points: number): string | null =>
  points === 0 ? null : `${points < 0 ? "−" : "+"}${pointsText(Math.abs(points))}`;

function doorScore(doorKey: string): number {
  const door = findSurface(doorKey);
  return door?.kind === "door" ? door.decorScore : 0;
}
