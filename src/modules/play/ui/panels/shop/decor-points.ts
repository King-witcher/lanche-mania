import { EQUAL_DECOR_LIMIT, type RoomPieces } from "@/modules/cafe/client";
import type { Furniture, Surface } from "@/modules/catalog";

/**
 * `score` goes next to the decoration icon; `average` is there when it is worth
 * that only with every piece of its kind; `note` says why it would not count.
 */
export type DecorPoints = { score: number; average?: string; note?: string };

/** One gala chair among 56 adds less than a point: whoever sees the score has to know. */
export const AVERAGE_TEXT: Partial<Record<Furniture["kind"] | Surface["kind"], string>> = {
  stove: "Conta a média de todos os fogões.",
  counter: "Conta a média de todos os balcões.",
  table: "Conta a média de todas as mesas.",
  chair: "Conta a média de todas as cadeiras.",
};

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
  const average = AVERAGE_TEXT[piece.kind];
  return average ? { score, average } : { score };
}

/** The same in words, for the details of the piece. */
export const decorText = ({ score, average, note }: DecorPoints): string =>
  [`Decoração: ${score}.`, average, note].filter(Boolean).join(" ");

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;
