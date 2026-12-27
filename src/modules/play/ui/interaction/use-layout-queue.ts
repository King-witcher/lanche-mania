"use client";

import { useCallback, useMemo } from "react";
import type { ActionResult, GameSnapshot } from "../../application/contracts/snapshot";
import { buyFurniture, moveFurniture, placeStoredFurniture, sellFurniture, sellStoredFurniture, storeFurniture } from "../actions";
import type { RunAction } from "../state/use-game";
import { applyLayoutOps, enqueueOp, type LayoutChange, type LayoutOp, withDecor } from "./layout-ops";
import { useActionQueue } from "./use-action-queue";

function send(op: LayoutOp): Promise<ActionResult> {
  switch (op.type) {
    case "move":
      return moveFurniture(op.itemId, op.x, op.y, op.rotation);
    case "buy":
      return buyFurniture(op.furnitureKey, op.x, op.y, op.rotation, op.replacesId);
    case "sell":
      return sellFurniture(op.itemId);
    case "sell-stored":
      return sellStoredFurniture(op.furnitureKey, op.count, op.inChest);
    case "store":
      return storeFurniture(op.itemId);
    case "take-out":
      return placeStoredFurniture(op.furnitureKey, op.x, op.y, op.rotation, op.replacesId);
  }
}

/**
 * Shows layout changes right away, so editing never waits for the network. A
 * change the server refuses disappears from `cafe`.
 *
 * Sending one twice is safe: a repeated purchase (or piece from the chest) finds
 * its own spot taken, or the piece it replaces gone; a repeated sale (or piece to store) finds no item, and a
 * repeated sale from the chest finds another quantity there.
 */
export function useLayoutQueue(run: RunAction, { cafe: saved, serverNow }: Pick<GameSnapshot, "cafe" | "serverNow">) {
  const perform = useCallback(([op]: readonly LayoutOp[]) => run(() => send(op)), [run]);
  const { ops, push } = useActionQueue<LayoutChange>(perform, { enqueue: enqueueOp });
  const cafe = useMemo(() => (ops.length > 0 ? withDecor(applyLayoutOps(saved, ops), serverNow) : saved), [saved, ops, serverNow]);
  return { cafe, ops, push };
}

export type LayoutQueue = ReturnType<typeof useLayoutQueue>;
