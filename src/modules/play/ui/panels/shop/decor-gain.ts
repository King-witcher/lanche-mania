import { DECOR_POINTS, decorGroupOf, EVENT_POINTS, TROPHY_POINTS, type DecorCount, type DecorGroup, type RoomDecor } from "@/modules/cafe/client";
import { eventCollectionOf, isEventOpen, isStartingPiece, isTrophy, type Furniture, type Surface } from "@/modules/catalog";
import { DECOR_NOUNS } from "../../decor-nouns";
import { lastDayOf } from "./event-dates";

/** What a piece is worth to the looks of a room (GDD §6), and whether one more would count in the room as it is now. */
export type DecorGain = {
  /** On every card, so that they can be compared. */
  points: number;
  /** The room already has all it takes of these. The card fades the number, and the details say why. */
  isFull: boolean;
  /** For the details. What a set adds has its own lines (`setLines`). */
  text: string;
};

const AFTER_EVENT = "Depois, conta como as outras peças.";

/** `inRoom`: this very piece is already in the room. */
export function decorGain(piece: Furniture | Surface, decor: RoomDecor, inRoom: boolean, nowMs: number): DecorGain {
  const group = decorGroupOf(piece.kind);
  if (isTrophy(piece.key) && !inRoom) return { points: TROPHY_POINTS, isFull: false, text: `Decoração: ${TROPHY_POINTS}, além do limite da sala.` };
  const event = eventCollectionOf(piece.key);
  const lastDay = event && isEventOpen(event, nowMs) ? lastDayOf(event) : null;
  // The first of each piece of an event counts apart from the others.
  const forEvent = lastDay && !inRoom ? EVENT_POINTS : 0;

  if (group === "decor" && forEvent > 0) {
    return { points: forEvent, isFull: false, text: `Decoração: ${forEvent} até ${lastDay}, além do limite da sala. ${AFTER_EVENT}` };
  }
  if (group !== "decor" && isStartingPiece(piece.key)) {
    return { points: 0, isFull: true, text: "Peça simples do começo: não conta na decoração. Qualquer outra conta." };
  }
  const usual = usualGain(group, decor.groups[group]);
  const points = usual.points + forEvent;
  return forEvent > 0 ? { points, isFull: false, text: `Decoração: ${points} até ${lastDay}. ${AFTER_EVENT}` } : usual;
}

/** Each piece counts by itself, up to what the room takes. */
function usualGain(group: DecorGroup, { pieces, limit }: DecorCount): DecorGain {
  const points = DECOR_POINTS[group];
  const { article, noun } = DECOR_NOUNS[group];
  // A room has a single floor: another one takes the place of the one in use, and is worth the same.
  if (limit === 1) return { points, isFull: false, text: `Decoração: ${points}, em qualquer estilo.` };
  const isFull = pieces >= limit;
  const inThisRoom = isFull
    ? `A sala já tem ${article} ${limit} ${noun} que contam: daqui em diante, escolha pelo gosto.`
    : `${capitalized(noun)} que contam nesta sala: ${pieces} de ${limit}.`;
  return { points, isFull, text: `Decoração: ${points}. ${inThisRoom}` };
}

const capitalized = (text: string) => text[0].toUpperCase() + text.slice(1);
