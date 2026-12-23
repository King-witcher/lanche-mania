import { AVERAGED_KINDS, EQUAL_DECOR_LIMIT, type RoomPieces } from "@/modules/cafe/client";
import { findSurface, type Furniture, type FurnitureKind, type Surface } from "@/modules/catalog";

/**
 * What the shop says about the looks of a piece. Decor adds its points as they
 * are ("+3 pontos"); floors, walls and doors, the difference to the one in use;
 * chairs and the like count by their average, so they show their own score
 * ("Decoração 8"), the same for everybody. Sets have their own lines (`setLines`).
 */
export function decorPoints(piece: Furniture | Surface, room: RoomPieces): string | null {
  switch (piece.kind) {
    case "floor":
    case "wall":
    case "door":
      return signedPoints(piece.decorScore - (findSurface(room[`${piece.kind}Key`])?.decorScore ?? 0));
    case "decor":
    case "wall_decor": {
      if (!hasEnough(piece, room)) return signedPoints(piece.decorScore);
      return `Você já tem ${copiesOf(piece, room)}: só ${EQUAL_DECOR_LIMIT} iguais contam`;
    }
    default:
      return `Decoração ${piece.decorScore}`;
  }
}

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;

const hasEnough = (piece: Furniture, room: RoomPieces): boolean => copiesOf(piece, room) >= EQUAL_DECOR_LIMIT;

export const isAveraged = (kind: FurnitureKind): boolean => AVERAGED_KINDS.includes(kind);

export const pointsText = (points: number): string => `${points} ${points === 1 ? "ponto" : "pontos"}`;

const signedPoints = (points: number): string | null =>
  points === 0 ? null : `${points < 0 ? "−" : "+"}${pointsText(Math.abs(points))}`;
