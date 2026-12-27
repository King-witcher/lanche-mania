import type { Furniture, Price } from "../types";
import { CHAIRS, COLORED_CHAIRS } from "./furniture/chairs";
import { COUNTERS } from "./furniture/counters";
import { DECOR } from "./furniture/decor";
import { STOVES, UPGRADED_STOVES } from "./furniture/stoves";
import { COLORED_TABLES, TABLES } from "./furniture/tables";
import { WALL_DECOR } from "./furniture/wall-decor";
import { EVENT_COLLECTIONS } from "./event-collections";
import { KEEPSAKES } from "./keepsakes";

/**
 * What the shop sells. Most pieces belong to a collection (content/style-lines.ts); the others are loose. Pieces of one
 * that unlock together count as one novelty of that level.
 *
 * The price is for the looks and never for an advantage: every piece decorates the
 * same but the plain ones of the start (GDD §6). Redoing the whole room costs
 * about one or two levels of coins in any collection when it unlocks, so what is
 * bought by the dozen (chairs, tables, counters, stoves) stays cheap even in the
 * richest ones; what is bought once may cost more.
 */
export const FURNITURE: readonly Furniture[] = [...STOVES, ...COUNTERS, ...TABLES, ...CHAIRS, ...DECOR, ...WALL_DECOR];

/** Every piece there can be in a room or in the chest: what is always on sale, its other colors, the improved stoves, the pieces of events and the presents. */
export const ALL_FURNITURE: readonly Furniture[] = [
  ...FURNITURE,
  ...COLORED_TABLES,
  ...COLORED_CHAIRS,
  ...UPGRADED_STOVES,
  ...EVENT_COLLECTIONS.flatMap(({ furniture }) => furniture),
  ...KEEPSAKES,
];

/** Selling a piece gives back half its price, rounded down, in the same currency (GDD §3). */
export function furnitureRefund({ currency, amount }: Price): Price {
  return { currency, amount: Math.floor(amount / 2) };
}
