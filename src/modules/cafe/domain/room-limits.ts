import { findFurniture, type FurnitureKind } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { requireFurniture } from "./furniture";
import type { PlacedItem, PlacementCandidate } from "./types";

/** Kinds with a limit in the room. Pieces that are only for the looks have none. */
export type LimitedKind = Extract<FurnitureKind, "chair" | "table" | "counter" | "stove">;

/** As far as the kitchen was balanced (docs/decisions/decoracao.md, 2026-12-26). */
const MAX_STOVES = 20;
const MAX_COUNTERS = 30;

type Pieces = readonly { furnitureKey: string }[];
type Room = { items: readonly PlacedItem[] };

/**
 * How many of each kind one room takes, so nobody buys far more than they need
 * (GDD §8). What is in the chest never counts. `maxChairs` follows the team of
 * this café, which this module does not know about. Null when there is no limit.
 */
export function roomLimitOf(kind: FurnitureKind, maxChairs: number): number | null {
  switch (kind) {
    case "chair":
      return maxChairs;
    case "table":
      // Enough for a hall of tables for two.
      return Math.floor(maxChairs / 2);
    case "stove":
      return MAX_STOVES;
    case "counter":
      return MAX_COUNTERS;
    default:
      return null;
  }
}

/** Whether one more of this kind is too many. A room already past its limit keeps everything it has. */
export function isRoomFullOf(items: Pieces, kind: FurnitureKind, maxChairs: number): boolean {
  const limit = roomLimitOf(kind, maxChairs);
  return limit !== null && items.filter(({ furnitureKey }) => findFurniture(furnitureKey)?.kind === kind).length >= limit;
}

export function ensureRoomForOneMore(items: Pieces, furnitureKey: string, maxChairs: number): void {
  const { kind } = requireFurniture(furnitureKey);
  if (isRoomFullOf(items, kind, maxChairs)) throw new DomainError(`cafe.too_many_${kind}s`, undefined, { furnitureKey });
}

/**
 * The piece that a new one dropped here takes the place of: only a chair for a
 * chair and a table for a table, of another model or color. Stoves and counters
 * hold food, so they change by the swap instead.
 */
export function replacedBy({ items }: Room, { furnitureKey, x, y }: Pick<PlacementCandidate, "furnitureKey" | "x" | "y">): PlacedItem | undefined {
  const kind = findFurniture(furnitureKey)?.kind;
  if (kind !== "chair" && kind !== "table") return undefined;
  return items.find((item) => item.x === x && item.y === y && item.furnitureKey !== furnitureKey && findFurniture(item.furnitureKey)?.kind === kind);
}
