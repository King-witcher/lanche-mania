import { AVERAGED_KINDS, EQUAL_DECOR_LIMIT, type RoomPieces } from "@/modules/cafe/client";
import { findSurface, type Furniture, type FurnitureKind, type Surface } from "@/modules/catalog";

/** `text` goes next to the decoration icon; `note` says what the number alone does not. */
export type DecorPoints = { text: string; note?: string };

/**
 * What the shop says about the looks of a piece. Decor adds its points as they
 * are ("+3"); floors, walls and doors, the difference to the one in use; chairs
 * and the like count by their average, so they show their own score ("8"), the
 * same for everybody. Sets have their own lines (`setLines`).
 */
export function decorPoints(piece: Furniture | Surface, room: RoomPieces): DecorPoints | null {
  switch (piece.kind) {
    case "floor":
    case "wall":
    case "door": {
      const change = piece.decorScore - (findSurface(room[`${piece.kind}Key`])?.decorScore ?? 0);
      return change === 0 ? null : { text: signed(change) };
    }
    case "decor":
    case "wall_decor":
      if (!hasEnough(piece, room)) return { text: signed(piece.decorScore) };
      return { text: "+0", note: `Você já tem ${copiesOf(piece, room)}: só ${EQUAL_DECOR_LIMIT} iguais contam.` };
    default:
      return { text: `${piece.decorScore}` };
  }
}

/** The same in words, for the details of the piece. */
export const decorText = ({ text, note }: DecorPoints): string => note ?? `Decoração: ${text}`;

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;

const hasEnough = (piece: Furniture, room: RoomPieces): boolean => copiesOf(piece, room) >= EQUAL_DECOR_LIMIT;

export const isAveraged = (kind: FurnitureKind): boolean => AVERAGED_KINDS.includes(kind);

const signed = (points: number): string => `${points < 0 ? "−" : "+"}${Math.abs(points)}`;
