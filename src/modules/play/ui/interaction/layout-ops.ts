import { findFurniture, type Currency, type Rotation } from "@/modules/catalog";
import type { CafeView, PlacedItemView } from "@/modules/cafe/client";
import { movingPlacement, placementFits, type Placement } from "./screen-mode";

/**
 * Layout changes the player already sees but the server has not confirmed
 * yet. They are drawn on top of the last snapshot; a refused one is simply
 * dropped, so the item goes back to where the server says it is.
 */
export type LayoutChange =
  | { type: "move"; itemId: string; x: number; y: number; rotation: Rotation }
  | { type: "buy"; furnitureKey: string; x: number; y: number; rotation: Rotation }
  | { type: "sell"; itemId: string };

export type LayoutOp = LayoutChange & { opId: number };

const UNSAVED_PREFIX = "unsaved-";

/** A purchase still on its way to the server: it has no real id to move or sell yet. */
export const isUnsaved = (itemId: string) => itemId.startsWith(UNSAVED_PREFIX);

export function applyLayoutOps(cafe: CafeView, ops: readonly LayoutOp[]): CafeView {
  if (ops.length === 0) return cafe;
  return { ...cafe, items: ops.reduce(applyOp, cafe.items) };
}

function applyOp(items: PlacedItemView[], op: LayoutOp): PlacedItemView[] {
  switch (op.type) {
    case "move":
      return items.map((item) => (item.id === op.itemId ? { ...item, x: op.x, y: op.y, rotation: op.rotation } : item));
    case "sell":
      return items.filter((item) => item.id !== op.itemId);
    case "buy": {
      const { furnitureKey, x, y, rotation } = op;
      const kind = findFurniture(furnitureKey)?.kind;
      // The snapshot with the real item may arrive just before the op is removed.
      const arrived = items.some((item) => item.furnitureKey === furnitureKey && item.x === x && item.y === y);
      if (!kind || arrived) return items;
      return [...items, { id: `${UNSAVED_PREFIX}${op.opId}`, furnitureKey, kind, x, y, rotation }];
    }
  }
}

/**
 * Adds an op at the end. Turning the same item several times in a row sends
 * only the last position; the first op is never merged, it may be in flight.
 */
export function enqueueOp(ops: readonly LayoutOp[], op: LayoutOp): LayoutOp[] {
  const last = ops.at(-1);
  const merges = ops.length > 1 && op.type === "move" && last?.type === "move" && last.itemId === op.itemId;
  return merges ? [...ops.slice(0, -1), op] : [...ops, op];
}

/** What the purchases on their way will cost, to not offer money already spent. */
export function unsavedCost(ops: readonly LayoutOp[], currency: Currency): number {
  return ops.reduce((total, op) => {
    const price = op.type === "buy" ? findFurniture(op.furnitureKey)?.price : undefined;
    return price?.currency === currency ? total + price.amount : total;
  }, 0);
}

/** Where a moved or turned item was before. */
export type PastSpot = { itemId: string; x: number; y: number; rotation: Rotation };

/** The last change that can still be undone, skipping items sold or whose old spot was taken. */
export function undoStep(
  cafe: CafeView,
  history: readonly PastSpot[],
): { placement: Placement; itemId: string; rest: PastSpot[] } | null {
  for (let i = history.length - 1; i >= 0; i--) {
    const { itemId, x, y, rotation } = history[i];
    const item = cafe.items.find((candidate) => candidate.id === itemId);
    if (!item || (item.x === x && item.y === y && item.rotation === rotation)) continue;
    const placement = { ...movingPlacement(item), x, y, rotation };
    if (placementFits(cafe, placement)) return { placement, itemId, rest: history.slice(0, i) };
  }
  return null;
}
