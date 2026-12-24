import { equalLimitAt, type RoomPieces } from "@/modules/cafe/client";
import { decorAfterEvent, decorScoreAt, eventCollectionOf, isEventOpen, stacksAt, type Furniture, type Surface } from "@/modules/catalog";
import { lastDayOf } from "./event-dates";

/**
 * `score` goes next to the decoration icon; `average` is there when it is worth
 * that only with every piece of its kind; `note` says why it would not count;
 * `event`, that the score only lasts as long as an event, and what is left after it;
 * `stacks`, that every copy counts.
 */
export type DecorPoints = { score: number; average?: string; note?: string; event?: { until: string; after: number }; stacks?: true };

/** One gala chair among 56 adds less than a point: the section and the details say so. */
export const AVERAGE_TEXT: Partial<Record<Furniture["kind"] | Surface["kind"], string>> = {
  stove: "Conta a média de todos os fogões.",
  counter: "Conta a média de todos os balcões.",
  table: "Conta a média de todas as mesas.",
  chair: "Conta a média de todas as cadeiras.",
};

/**
 * What the shop says about the looks of a piece: always its own score, never
 * compared to what the room has. It is the same for everybody, but for the pieces
 * of an event, which follow the owner's level. Sets have their own lines (`setLines`).
 */
export function decorPoints(piece: Furniture | Surface, room: RoomPieces, nowMs: number, ownerLevel: number): DecorPoints {
  const worth = worthNow(piece, nowMs, ownerLevel);
  if (piece.kind === "decor" || piece.kind === "wall_decor") {
    if (stacksAt(piece, nowMs)) return { ...worth, stacks: true };
    const limit = equalLimitAt(piece, nowMs);
    if (copiesOf(piece, room) >= limit) return { ...worth, note: `Você já tem ${copiesOf(piece, room)}: só ${limit} iguais contam.` };
  }
  const average = AVERAGE_TEXT[piece.kind];
  return average ? { ...worth, average } : worth;
}

/** The score alone, whatever the room has. */
export function worthNow(piece: Furniture | Surface, nowMs: number, ownerLevel: number): Pick<DecorPoints, "score" | "event"> {
  const score = decorScoreAt(piece, nowMs, ownerLevel);
  const collection = eventCollectionOf(piece.key);
  if (!collection || !isEventOpen(collection, nowMs)) return { score };
  return { score, event: { until: lastDayOf(collection), after: decorAfterEvent(collection, piece.key) } };
}

/** The same in words, for the details of the piece. */
export const decorText = ({ score, average, note, event, stacks }: DecorPoints): string =>
  [event ? `Decoração: ${score} até ${event.until}, depois ${event.after}.` : `Decoração: ${score}.`, average, note, stacks && "Pode repetir: todos contam."].filter(Boolean).join(" ");

export const copiesOf = (piece: Furniture, room: RoomPieces): number =>
  room.items.filter(({ furnitureKey }) => furnitureKey === piece.key).length;
