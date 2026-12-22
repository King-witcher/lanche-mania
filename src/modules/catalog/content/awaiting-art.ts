import type { DoorStyle, Furniture } from "../types";

/**
 * Pieces ready to sell except for their art, so the shop does not have them yet.
 * When the files are in public/, move each one to its list: style-lines.test.ts
 * fails until then.
 */
export const FURNITURE_AWAITING_ART: readonly Furniture[] = [];

export const DOORS_AWAITING_ART: readonly DoorStyle[] = [];
