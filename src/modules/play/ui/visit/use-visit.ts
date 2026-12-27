"use client";

import { useCallback, useRef, useState } from "react";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { useClock } from "../clock/use-clock";
import { type Run, type Sent, useServerLine } from "../state/use-server-line";
import { useToasts } from "../state/use-toasts";
import { syncVisit } from "../visit-actions";
import { type VisitScene, visitSceneSnapshot } from "./scene-snapshot";

export type RunVisitAction = Run<VisitSnapshot>;

type Shown = { snapshot: VisitSnapshot; scene: VisitScene };

const celebrate = (snapshot: VisitSnapshot) => snapshot.notices.map((text) => ({ text, tone: "celebrate" as const }));

/**
 * Owns the visit snapshot on the client, like useGame. An answer to a request
 * older than the last adopted one is discarded whole. The host's `lastSync` is
 * never toasted: those coins are the host's, not the visitor's.
 */
export function useVisit(initialSnapshot: VisitSnapshot) {
  const hostUsername = initialSnapshot.host.username;
  const [shown, setShown] = useState<Shown>(() => ({ snapshot: initialSnapshot, scene: visitSceneSnapshot(initialSnapshot, null) }));
  const adopted = useRef(shown);
  const adoptedSeq = useRef(0);
  const clock = useClock();
  const { toasts, push, dismiss } = useToasts(celebrate(initialSnapshot));

  const adopt = useCallback(
    (next: VisitSnapshot, sent: Sent) => {
      if (sent.seq <= adoptedSeq.current) return;
      adoptedSeq.current = sent.seq;
      adopted.current = { snapshot: next, scene: visitSceneSnapshot(next, adopted.current) };
      setShown(adopted.current);
      clock.adopt(next.serverNow, sent.at);
      for (const toast of celebrate(next)) push(toast.text, toast.tone);
    },
    [clock, push],
  );

  const sync = useCallback(() => syncVisit(hostUsername), [hostUsername]);
  const { run, pending } = useServerLine({ sync, onSnapshot: adopt, notify: push });
  /** The last one the server sent, even before React draws it. */
  const latest = useCallback(() => adopted.current.snapshot, []);

  return { ...shown, latest, pending, run, toasts, pushToast: push, dismissToast: dismiss };
}
