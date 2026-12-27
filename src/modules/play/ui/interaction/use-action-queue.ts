"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult } from "../../application/snapshot";

const FIRST_RETRY_MS = 200;
const MAX_RETRY_MS = 3_000;

export type Queued<T> = T & { opId: number };

const append = <T>(ops: readonly T[], op: T): T[] => [...ops, op];

/**
 * Sends what the player does to the server one at a time, in order, so quick
 * clicks neither wait for the network nor get lost. `ops` has no answer yet:
 * the screen shows it as already done. The server still decides, and a refused
 * op only leaves the queue.
 *
 * `perform` answers null when there was no answer (offline, or another action
 * in progress): the op stays and goes again. That must be safe even if the
 * server had saved it and only the answer was lost, so the second time it has
 * to be refused without changing anything. Both functions must be stable.
 */
export function useActionQueue<T extends object>(
  perform: (op: Queued<T>) => Promise<ActionResult | null>,
  enqueue: (ops: readonly Queued<T>[], op: Queued<T>) => Queued<T>[] = append,
) {
  const [ops, setOps] = useState<Queued<T>[]>([]);
  // The sender reads the queue from here, so it finishes even after the player leaves the screen.
  const queue = useRef<Queued<T>[]>([]);
  const lastId = useRef(0);
  const sending = useRef(false);
  const mounted = useRef(false);

  const update = useCallback((next: Queued<T>[]) => {
    queue.current = next;
    setOps(next);
  }, []);

  const sendAll = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    let retryMs = FIRST_RETRY_MS;
    while (queue.current.length > 0) {
      const op = queue.current[0];
      const answer = await perform(op);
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
  }, [perform, update]);

  const push = useCallback(
    (change: T): Queued<T> => {
      const op = { ...change, opId: ++lastId.current };
      update(enqueue(queue.current, op));
      void sendAll();
      return op;
    },
    [enqueue, sendAll, update],
  );

  useEffect(() => {
    mounted.current = true;
    // Back from another page: goes on with what was left without an answer.
    void sendAll();
    return () => {
      mounted.current = false;
    };
  }, [sendAll]);

  const unsaved = ops.length > 0;
  useEffect(() => {
    if (!unsaved) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsaved]);

  /** The ones still in it at this very moment, before React draws again. */
  const waiting = useCallback(() => queue.current, []);

  return { ops, push, waiting };
}
