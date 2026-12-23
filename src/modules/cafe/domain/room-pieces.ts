import type { FurnitureKind } from "@/modules/catalog";

/** What the looks of a room depend on; positions do not matter. */
export type RoomPieces = {
  items: readonly { furnitureKey: string }[];
  floorKey: string;
  wallKey: string;
  doorKey: string;
};

/** Equal pieces of decor beyond this many add nothing: variety, not a hundred vases. */
export const EQUAL_DECOR_LIMIT = 4;

/**
 * The hall needs dozens of these, so what counts is how good they are on average
 * and not how many there are: otherwise chairs alone would outweigh everything else.
 */
export const AVERAGED_KINDS: readonly FurnitureKind[] = ["stove", "counter", "table", "chair"];
