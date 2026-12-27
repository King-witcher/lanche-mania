import { DECOR_POINTS, decorWorth, type DecorCount, type DecorGroup, type RoomDecor } from "@/modules/cafe/client";
import type { Furniture, Surface } from "@/modules/catalog";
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

const AFTER_EVENT = " Depois, conta como as outras peças.";

/** `inRoom`: this very piece is already in the room. */
export function decorGain(piece: Furniture | Surface, decor: RoomDecor, inRoom: boolean, nowMs: number): DecorGain {
  const { group, isPlain, withinLimit, beyondLimit, event } = decorWorth(piece, !inRoom, nowMs);
  if (isPlain) return { points: 0, isFull: true, text: "Peça simples do começo: não conta na decoração. Qualquer outra conta." };
  if (beyondLimit === 0) return usualGain(group, decor.groups[group]);

  const points = withinLimit + beyondLimit;
  const until = event ? ` até ${lastDayOf(event)}` : "";
  const apart = withinLimit === 0 ? ", além do limite da sala" : "";
  return { points, isFull: false, text: `Decoração: ${points}${until}${apart}.${event ? AFTER_EVENT : ""}` };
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
