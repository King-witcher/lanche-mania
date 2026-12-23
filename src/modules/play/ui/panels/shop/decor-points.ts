import { AVERAGED_KINDS, EQUAL_DECOR_LIMIT, type RoomPieces } from "@/modules/cafe/client";
import type { Furniture, FurnitureKind, Surface } from "@/modules/catalog";

/** `score` goes next to the decoration icon; `note` says why it would not count. */
export type DecorPoints = { score: number; note?: string };

/**
 * What the shop says about the looks of a piece: always its own score, the
 * same for everybody, never compared to what the room has. Sets have their own
 * lines (`setLines`).
 */
export function decorPoints(piece: Furniture | Surface, room: RoomPieces): DecorPoints {
  const score = piece.decorScore;
  if ((piece.kind === "decor" || piece.kind === "wall_decor") && copiesOf(piece, room) >= EQUAL_DECOR_LIMIT) {
    return { score, note: `Você já tem ${copiesOf(piece, room)}: só ${EQUAL_DECOR_LIMIT} iguais contam.` };
  }
  return { score };
}

/** The same in words, for the details of the piece. */
export const decorText = ({ score, note }: DecorPoints): string => `Decoração: ${score}.${note ? ` ${note}` : ""}`;

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;

export const isAveraged = (kind: FurnitureKind): boolean => AVERAGED_KINDS.includes(kind);
