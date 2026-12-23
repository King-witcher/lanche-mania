import { stacksAt, type Furniture, type FurnitureKind } from "@/modules/catalog";

/** What the looks of a room depend on; positions do not matter. */
export type RoomPieces = {
  items: readonly { furnitureKey: string }[];
  floorKey: string;
  wallKey: string;
  doorKey: string;
};

/**
 * Equal pieces of decor beyond this many add nothing. A pair, for symmetry: with four,
 * piling up cheap pieces in a plain room was worth more than furnishing it well.
 */
export const EQUAL_DECOR_LIMIT = 2;
/** How many equal copies of a piece count. */
export const equalLimitAt = (piece: Furniture, nowMs: number): number => (stacksAt(piece, nowMs) ? Infinity : EQUAL_DECOR_LIMIT);

/**
 * The hall needs dozens of these, so what counts is how good they are on average
 * and not how many there are: otherwise chairs alone would outweigh everything else.
 */
export const AVERAGED_KINDS: readonly FurnitureKind[] = ["stove", "counter", "table", "chair"];
