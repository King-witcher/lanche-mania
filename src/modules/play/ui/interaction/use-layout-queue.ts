"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { ActionResult } from "../../application/snapshot";
import { buyFurniture, moveFurniture, placeStoredFurniture, sellFurniture, sellStoredFurniture, storeFurniture } from "../actions";
import type { RunAction } from "../state/use-game";
import { applyLayoutOps, enqueueOp, type LayoutChange, type LayoutOp } from "./layout-ops";

const FIRST_RETRY_MS = 200;
const MAX_RETRY_MS = 3_000;

function send(op: LayoutOp): Promise<ActionResult> {
  switch (op.type) {
    case "move":
      return moveFurniture(op.itemId, op.x, op.y, op.rotation);
    case "buy":
      return buyFurniture(op.furnitureKey, op.x, op.y, op.rotation);
    case "sell":
      return sellFurniture(op.itemId);
    case "sell-stored":
      return sellStoredFurniture(op.furnitureKey, op.count, op.inChest);
    case "store":
      return storeFurniture(op.itemId);
    case "take-out":
      return placeStoredFurniture(op.furnitureKey, op.x, op.y, op.rotation);
  }
}

/**
 * Shows layout changes right away and sends them to the server one at a time,
 * in order, so editing never waits for the network. The server still decides:
 * `run` reports a refusal and the change disappears from `cafe`.
 */
export function useLayoutQueue(run: RunAction, saved: CafeView) {
  const [ops, setOps] = useState<LayoutOp[]>([]);
  // The sender reads the queue from here, so it finishes even after the player leaves the screen.
  const queue = useRef<LayoutOp[]>([]);
  const lastId = useRef(0);
  const sending = useRef(false);
  const mounted = useRef(false);
  const cafe = useMemo(() => applyLayoutOps(saved, ops), [saved, ops]);

  const update = useCallback((next: LayoutOp[]) => {
    queue.current = next;
    setOps(next);
  }, []);

  /**
   * No answer (offline, or another action in progress) keeps the change and
   * tries again. That is safe even if the server had saved it and only the
   * answer was lost: a repeated purchase (or piece from the chest) finds its
   * own spot taken, a repeated sale (or piece to store) finds no item, a repeated
   * sale from the chest finds another quantity there, and all are refused
   * without changing anything.
   */
  const sendAll = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    let retryMs = FIRST_RETRY_MS;
    while (queue.current.length > 0) {
      const op = queue.current[0];
      const answer = await run(() => send(op));
      if (answer) {
        update(queue.current.filter(({ opId }) => opId !== op.opId));
        retryMs = FIRST_RETRY_MS;
        continue;
      }
      if (!mounted.current) break;
      await new Promise((resolve) => setTimeout(resolve, retryMs));
      retryMs = Math.min(MAX_RETRY_MS, retryMs * 2);
    }
    sending.current = false;
  }, [run, update]);

  const push = useCallback(
    (change: LayoutChange): LayoutOp => {
      const op = { ...change, opId: ++lastId.current };
      update(enqueueOp(queue.current, op));
      void sendAll();
      return op;
    },
    [sendAll, update],
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const unsaved = ops.length > 0;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  return { cafe, ops, push };
}

export type LayoutQueue = ReturnType<typeof useLayoutQueue>;
