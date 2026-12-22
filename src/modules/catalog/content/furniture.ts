import type { Furniture, Price } from "../types";
import { CHAIRS } from "./furniture/chairs";
import { COUNTERS } from "./furniture/counters";
import { DECOR } from "./furniture/decor";
import { STOVES } from "./furniture/stoves";
import { TABLES } from "./furniture/tables";
import { WALL_DECOR } from "./furniture/wall-decor";

/**
 * Every piece belongs to a style line (content/style-lines.ts). Pieces of a line
 * that unlock together count as one novelty of that level.
 *
 * From level 21 on, prices are luxury prices: the coins pile up after the last
 * expansion, and these pieces, the paints and the doors are where they go. They
 * are for looks: by then the decor bonus is usually at its +50% cap.
 * Where a kind has a piece paid in Diamonds, that one decorates the most.
 */
export const FURNITURE: readonly Furniture[] = [...STOVES, ...COUNTERS, ...TABLES, ...CHAIRS, ...DECOR, ...WALL_DECOR];

/** Selling a piece gives back half its price, rounded down, in the same currency (GDD §3). */
export function furnitureRefund({ currency, amount }: Price): Price {
  return { currency, amount: Math.floor(amount / 2) };
}
