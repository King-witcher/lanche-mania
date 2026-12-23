"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { VisitActionResult, VisitSnapshot } from "../../application/visit-snapshot";
import { useServerClock } from "../state/use-server-clock";
import { useToasts } from "../state/use-toasts";
import { syncVisit } from "../visit-actions";
import { type VisitScene, visitSceneSnapshot } from "./scene-snapshot";

const SYNC_EVERY_MS = 15_000;
const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

export type RunVisitAction = (action: () => Promise<VisitActionResult>) => Promise<VisitActionResult | null>;

type Adopted = { snapshot: VisitSnapshot; scene: VisitScene };

const celebrate = (snapshot: VisitSnapshot) => snapshot.notices.map((text) => ({ text, tone: "celebrate" as const }));

/**
 * Owns the visit snapshot on the client, like useGame: one action at a time
 * (`pending`), background syncs that never block it, and responses older than
 * the last adopted one discarded. The host's `lastSync` is never toasted:
 * those coins are the host's, not the visitor's.
 */
export function useVisit(initialSnapshot: VisitSnapshot) {
  const hostUsername = initialSnapshot.host.username;
  const [adopted, setAdopted] = useState<Adopted>(() => ({
    snapshot: initialSnapshot,
    scene: visitSceneSnapshot(initialSnapshot, null),
  }));
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  const requestSeq = useRef(0);
  const adoptedSeq = useRef(0);
  const shownBefore = useRef(false);
  const clock = useServerClock(initialSnapshot.serverNow);
  const { toasts, push, dismiss } = useToasts(celebrate(initialSnapshot));
  const { adopt: adoptClock } = clock;

  const request = useCallback(
    async (action: () => Promise<VisitActionResult>): Promise<VisitActionResult | null> => {
      const seq = ++requestSeq.current;
      const sentAt = Date.now();
      let result: VisitActionResult;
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
        setAdopted((current) => ({ snapshot: next, scene: visitSceneSnapshot(next, current) }));
        adoptClock(next.serverNow, sentAt);
        for (const toast of celebrate(next)) push(toast.text, toast.tone);
      }
      return result;
    },
    [adoptClock, push],
  );

  const run: RunVisitAction = useCallback(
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

  const refresh = useCallback(() => {
    if (!pendingRef.current) void request(() => syncVisit(hostUsername));
  }, [request, hostUsername]);

  useEffect(() => {
    const sync = () => {
      if (document.visibilityState === "visible") refresh();
    };
    // Back from another page: Next kept this one, with the snapshot it had when it was left.
    if (shownBefore.current) sync();
    shownBefore.current = true;
    const timer = setInterval(sync, SYNC_EVERY_MS);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [refresh]);

  return {
    snapshot: adopted.snapshot,
    scene: adopted.scene,
    nowMs: clock.nowMs,
    pending,
    run,
    refresh,
    toasts,
    pushToast: push,
    dismissToast: dismiss,
  };
}
