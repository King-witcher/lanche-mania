import { decorWorth, type CafeView } from "@/modules/cafe/client";
import type { Furniture } from "@/modules/catalog";
import { DECOR_NOUNS } from "../decor-nouns";
import { lastDayOf } from "../panels/shop/event-dates";

export type DecorInRoom = {
  /** What it adds; 0 when it adds nothing, or when that depends on which of the pieces is counted. */
  points: number;
  /** Only what the number does not say. */
  note?: string;
};

/**
 * What a piece that is already in the room adds to its looks (GDD §6). The shop
 * says what one more would add; here the question is whether to change this one,
 * or to take it out.
 */
export function decorInRoom(piece: Furniture, { decor, items }: Pick<CafeView, "decor" | "items">, nowMs: number): DecorInRoom {
  const { group, isPlain, withinLimit, beyondLimit, event } = decorWorth(piece, true, nowMs);
  if (isPlain) return { points: 0, note: "Peça simples: não conta na decoração." };
  const { pieces, limit } = decor.groups[group];
  const isOverLimit = pieces > limit;
  const points = beyondLimit + (isOverLimit ? 0 : withinLimit);
  if (event) {
    // Its copies are decor like any other.
    const hasCopies = items.filter(({ furnitureKey }) => furnitureKey === piece.key).length > 1;
    if (hasCopies) return { points: 0, note: `Até ${lastDayOf(event)}, uma destas conta além do limite da sala.` };
    return { points, note: `Até ${lastDayOf(event)}.` };
  }
  if (isOverLimit && beyondLimit === 0) return { points: 0, note: `Na decoração contam ${limit} ${DECOR_NOUNS[group].noun}, e você tem ${pieces}.` };
  return { points };
}
