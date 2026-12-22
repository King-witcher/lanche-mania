"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult, GameSnapshot } from "../../application/snapshot";
import { syncGame } from "../actions";
import { syncSummaryLines } from "./sync-summary";
import { useServerClock } from "./use-server-clock";
import { useToasts, type ToastInput } from "./use-toasts";

const SYNC_EVERY_MS = 15_000;
const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

export type RunAction = (action: () => Promise<ActionResult>) => Promise<ActionResult | null>;

function snapshotToasts(snapshot: GameSnapshot): ToastInput[] {
  return [
    ...syncSummaryLines(snapshot.lastSync).map((text) => ({ text, tone: "success" as const })),
    ...snapshot.notices.map((text) => ({ text, tone: "celebrate" as const })),
  ];
}

/**
 * Owns the snapshot on the client. Player actions run one at a time
 * (`pending`); background syncs never block them, and a response older than
 * the last adopted one is discarded so a slow sync cannot undo an action.
 */
export function useGame(initialSnapshot: GameSnapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const requestSeq = useRef(0);
  const adoptedSeq = useRef(0);
  const clock = useServerClock(initialSnapshot.serverNow);
  const { toasts, push, dismiss } = useToasts(snapshotToasts(initialSnapshot));
  const { adopt: adoptClock } = clock;

  const request = useCallback(
    async (action: () => Promise<ActionResult>): Promise<ActionResult | null> => {
      const seq = ++requestSeq.current;
      const sentAt = Date.now();
      let result: ActionResult;
      try {
        result = await action();
      } catch {
        push(OFFLINE_MESSAGE, "error");
        return null;
      }
      if (!result.ok) push(result.error, "error");
      const next = result.snapshot;
      if (next && seq > adoptedSeq.current) {
        adoptedSeq.current = seq;
        setSnapshot(next);
        adoptClock(next.serverNow, sentAt);
        for (const toast of snapshotToasts(next)) push(toast.text, toast.tone);
      }
      return result;
    },
    [adoptClock, push],
  );

  const run: RunAction = useCallback(
    async (action) => {
      if (pendingRef.current) return null;
      pendingRef.current = true;
      setPending(true);
      try {
        return await request(action);
      } finally {
        pendingRef.current = false;
        setPending(false);
      }
    },
    [request],
  );

  useEffect(() => {
    const sync = () => {
      if (pendingRef.current || document.visibilityState !== "visible") return;
      void request(syncGame);
    };
    const timer = setInterval(sync, SYNC_EVERY_MS);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [request]);

  return { snapshot, nowMs: clock.nowMs, pending, run, toasts, pushToast: push, dismissToast: dismiss };
}
