import type { Furniture, Price } from "../types";
import { CHAIRS, COLORED_CHAIRS } from "./furniture/chairs";
import { COUNTERS } from "./furniture/counters";
import { DECOR } from "./furniture/decor";
import { STOVES, UPGRADED_STOVES } from "./furniture/stoves";
import { COLORED_TABLES, TABLES } from "./furniture/tables";
import { WALL_DECOR } from "./furniture/wall-decor";
import { EVENT_COLLECTIONS } from "./event-collections";

/**
 * What the shop sells. Most pieces belong to a collection (content/style-lines.ts); the others are loose. Pieces of one
 * that unlock together count as one novelty of that level.
 *
 * From level 21 on, prices are luxury prices: the coins pile up after the last
 * expansion, and these pieces, the paints and the doors are where they go. They
 * are for looks: by then each point of decor brings few customers.
 * A piece paid in Diamonds decorates more than the others of its kind from about the same levels; much later ones may pass it.
 */
export const FURNITURE: readonly Furniture[] = [...STOVES, ...COUNTERS, ...TABLES, ...CHAIRS, ...DECOR, ...WALL_DECOR];

/** Every piece there can be in a room or in the chest: what is always on sale, its other colors, the improved stoves and the pieces of events. */
export const ALL_FURNITURE: readonly Furniture[] = [
  ...FURNITURE,
  ...COLORED_TABLES,
  ...COLORED_CHAIRS,
  ...UPGRADED_STOVES,
  ...EVENT_COLLECTIONS.flatMap(({ furniture }) => furniture),
];

/** Selling a piece gives back half its price, rounded down, in the same currency (GDD §3). */
export function furnitureRefund({ currency, amount }: Price): Price {
  return { currency, amount: Math.floor(amount / 2) };
}
