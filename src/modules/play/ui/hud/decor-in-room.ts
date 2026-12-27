import { DECOR_POINTS, decorGroupOf, TROPHY_POINTS, type CafeView } from "@/modules/cafe/client";
import { eventCollectionOf, isEventOpen, isStartingPiece, isTrophy, type Furniture } from "@/modules/catalog";
import { DECOR_NOUNS } from "../decor-nouns";
import { swapModelsOf } from "../interaction/piece-offer";
import { lastDayOf } from "../panels/shop/event-dates";

/**
 * What a piece that is already in the room adds to its looks (GDD §6). The shop
 * says what one more would add; here the question is whether to change this one,
 * or to take it out.
 */
export function decorInRoomText(piece: Furniture, { decor, items }: Pick<CafeView, "decor" | "items">, nowMs: number): string {
  const group = decorGroupOf(piece.kind);
  if (group !== "decor" && isStartingPiece(piece.key)) return "Peça simples: não conta na decoração.";
  if (isTrophy(piece.key)) return `Soma ${TROPHY_POINTS} de decoração, além do limite da sala.`;
  const event = eventCollectionOf(piece.key);
  if (event && isEventOpen(event, nowMs)) {
    // Its copies are decor like any other.
    const hasCopies = items.filter(({ furnitureKey }) => furnitureKey === piece.key).length > 1;
    return `Até ${lastDayOf(event)}, ${hasCopies ? "uma destas conta" : "conta"} além do limite da sala.`;
  }
  const { pieces, limit } = decor.groups[group];
  if (pieces > limit) return `Na decoração desta sala contam ${limit} ${DECOR_NOUNS[group].noun}, e você tem ${pieces}.`;
  return `Soma ${DECOR_POINTS[group]} de decoração.`;
}

/** A plain piece, once the player has the level for one that counts. The other colors of the plain one do not. */
export const canLookBetter = (piece: Furniture, playerLevel: number): boolean =>
  isStartingPiece(piece.key) && swapModelsOf(piece, playerLevel).some(([model]) => !isStartingPiece(model.key));
