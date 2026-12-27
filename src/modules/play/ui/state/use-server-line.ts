"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createActionLine } from "./action-line";
import type { ToastTone } from "./use-toasts";

const SYNC_EVERY_MS = 15_000;
export const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

export type Answer<S> = { ok: true; snapshot: S } | { ok: false; code: string; error: string; snapshot?: S };

/** Which request an answer is for, and when it was sent, on this device's clock. */
export type Sent = { seq: number; at: number };

/**
 * Sends an action when the ones before it have an answer. Null: there was no
 * answer (offline). `stillApplies` is asked when its turn comes: what the
 * actions before it left with nothing to do is not sent, and gives null too.
 */
export type Run<S> = (action: () => Promise<Answer<S>>, stillApplies?: () => boolean) => Promise<Answer<S> | null>;

export const wasTaken = async (answer: Promise<Answer<unknown> | null>): Promise<boolean> => (await answer)?.ok ?? false;

type ServerLineOptions<S> = {
  /** All must be stable. */
  sync: () => Promise<Answer<S>>;
  onSnapshot: (snapshot: S, sent: Sent) => void;
  notify: (text: string, tone: ToastTone) => void;
};

/**
 * The conversation of a screen with the server: the player's actions in line
 * (`pending` while there are any), and a sync now and then, which never holds
 * them. An answer may come after a later one: `onSnapshot` decides what to
 * keep of it.
 */
export function useServerLine<S>({ sync, onSnapshot, notify }: ServerLineOptions<S>): { run: Run<S>; pending: boolean } {
  const [pending, setPending] = useState(false);
  const [line] = useState(() => createActionLine(setPending));
  const lastSeq = useRef(0);
  const shownBefore = useRef(false);

  const request = useCallback(
    async (action: () => Promise<Answer<S>>): Promise<Answer<S> | null> => {
      const sent = { seq: ++lastSeq.current, at: Date.now() };
      let answer: Answer<S>;
      try {
        answer = await action();
      } catch {
        notify(OFFLINE_MESSAGE, "error");
        return null;
      }
      if (!answer.ok) notify(answer.error, "error");
      if (answer.snapshot) onSnapshot(answer.snapshot, sent);
      return answer;
    },
    [onSnapshot, notify],
  );

  const run: Run<S> = useCallback(
    (action, stillApplies = () => true) => line.add(async () => (stillApplies() ? request(action) : null)),
    [line, request],
  );

  useEffect(() => {
    const renew = () => {
      if (!line.isBusy() && document.visibilityState === "visible") void request(sync);
    };
    // Back from another page: Next kept this one, with the snapshot it had when it was left.
    if (shownBefore.current) renew();
    shownBefore.current = true;
    const timer = setInterval(renew, SYNC_EVERY_MS);
    window.addEventListener("focus", renew);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", renew);
    };
  }, [line, request, sync]);

  return { run, pending };
}
