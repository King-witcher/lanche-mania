import { findFurniture, type Currency, type Rotation } from "@/modules/catalog";
import { type CafeView, roomDecor, type StoredFurniture } from "@/modules/cafe/client";
import { movingPlacement, placementFits, type Placement } from "./screen-mode";

/**
 * Layout changes the player already sees but the server has not confirmed
 * yet. They are drawn on top of the last snapshot; a refused one is simply
 * dropped, so the item goes back to where the server says it is.
 */
export type LayoutChange =
  | { type: "move"; itemId: string; x: number; y: number; rotation: Rotation }
  | ({ type: "buy" } & NewPiece)
  | { type: "sell"; itemId: string }
  | { type: "store"; itemId: string }
  /** Straight from the chest; `inChest` is how many were there. */
  | { type: "sell-stored"; furnitureKey: string; count: number; inChest: number }
  /** From the chest back to the room. */
  | ({ type: "take-out" } & NewPiece);

/** `replacesId`: the chair or table it was dropped on, which goes to the chest. */
type NewPiece = { furnitureKey: string; x: number; y: number; rotation: Rotation; replacesId?: string };

export type LayoutOp = LayoutChange & { opId: number };

const UNSAVED_PREFIX = "unsaved-";

/** A new item still on its way to the server: it has no real id to move, store or sell yet. */
export const isUnsaved = (itemId: string) => itemId.startsWith(UNSAVED_PREFIX);

export function applyLayoutOps(cafe: CafeView, ops: readonly LayoutOp[]): CafeView {
  return ops.reduce(applyOp, cafe);
}

/** With what its pieces add up to in decoration: the server only knows about the ones it already has. */
export const withDecor = (cafe: CafeView, nowMs: number): CafeView => ({ ...cafe, decor: roomDecor(cafe, nowMs) });

function applyOp(cafe: CafeView, op: LayoutOp): CafeView {
  const { items } = cafe;
  switch (op.type) {
    case "move":
      return {
        ...cafe,
        items: items.map((item) => (item.id === op.itemId ? { ...item, x: op.x, y: op.y, rotation: op.rotation } : item)),
      };
    case "sell":
    case "store": {
      const gone = items.find((item) => item.id === op.itemId);
      if (!gone) return cafe;
      const left = { ...cafe, items: items.filter((item) => item !== gone) };
      return op.type === "store" ? { ...left, stored: withStored(cafe.stored, gone.furnitureKey, 1) } : left;
    }
    case "sell-stored":
      // Another quantity: the snapshot after the sale arrived first, or the server will refuse it.
      if (storedCount(cafe.stored, op.furnitureKey) !== op.inChest) return cafe;
      return { ...cafe, stored: withStored(cafe.stored, op.furnitureKey, -op.count) };
    case "buy":
    case "take-out": {
      const { furnitureKey, x, y, rotation, replacesId } = op;
      const kind = findFurniture(furnitureKey)?.kind;
      // The snapshot with the real item may arrive just before the op is removed.
      const arrived = items.some(
        (item) => item.furnitureKey === furnitureKey && item.x === x && item.y === y && item.rotation === rotation,
      );
      if (!kind || arrived) return cafe;
      const replaced = items.find(({ id }) => id === replacesId);
      // Already gone: the server will refuse it.
      if (replacesId && !replaced) return cafe;
      const stored = replaced ? withStored(cafe.stored, replaced.furnitureKey, 1) : cafe.stored;
      const others = items.filter((item) => item !== replaced);
      const added = { ...cafe, stored, items: [...others, { id: `${UNSAVED_PREFIX}${op.opId}`, furnitureKey, kind, x, y, rotation }] };
      return op.type === "take-out" ? { ...added, stored: withStored(stored, furnitureKey, -1) } : added;
    }
  }
}

export const storedCount = (stored: readonly StoredFurniture[], furnitureKey: string): number =>
  stored.find((piece) => piece.furnitureKey === furnitureKey)?.quantity ?? 0;

function withStored(stored: readonly StoredFurniture[], furnitureKey: string, change: number): StoredFurniture[] {
  const others = stored.filter((piece) => piece.furnitureKey !== furnitureKey);
  const quantity = storedCount(stored, furnitureKey) + change;
  // Same order as the server, so cards do not jump when the answer arrives.
  return quantity > 0 ? [...others, { furnitureKey, quantity }].sort((a, b) => (a.furnitureKey < b.furnitureKey ? -1 : 1)) : others;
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

/** The last change that can still be undone, skipping items sold, stored or whose old spot was taken. */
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
