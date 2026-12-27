"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult } from "../../application/contracts/snapshot";

/** Offline, each try waits longer than the one before. */
const FIRST_RETRY_MS = 200;
const MAX_RETRY_MS = 3_000;

export type Queued<T> = T & { opId: number };

type QueueOptions<T> = {
  enqueue?: (ops: readonly Queued<T>[], op: Queued<T>) => Queued<T>[];
  /** How many may go in one request. */
  atOnce?: number;
  /** Waits this long before each request, for the rest of the same gesture to go along. */
  gatherMs?: number;
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const append = <T>(ops: readonly T[], op: T): T[] => [...ops, op];

/**
 * Sends what the player does to the server in order, so quick clicks neither
 * wait for the network nor get lost. `ops` has no answer yet: the screen shows
 * it as already done. The server still decides, and a refused op only leaves
 * the queue. One goes at a time or, with `atOnce`, together with those that
 * piled up behind it while the last answer did not come.
 *
 * `perform` answers null when there was no answer (offline): the op stays and
 * goes again. That must be safe even if the server had saved it and only the
 * answer was lost, so the second time it has to be refused without changing
 * anything. Both functions must be stable.
 */
export function useActionQueue<T extends object>(
  perform: (ops: readonly Queued<T>[]) => Promise<ActionResult | null>,
  { enqueue = append, atOnce = 1, gatherMs = 0 }: QueueOptions<T> = {},
) {
  const [ops, setOps] = useState<Queued<T>[]>([]);
  // The sender reads the queue from here, so it finishes even after the player leaves the screen.
  const queue = useRef<Queued<T>[]>([]);
  const lastId = useRef(0);
  const sending = useRef(false);
  const mounted = useRef(false);
  const whenEmpty = useRef<(() => void)[]>([]);

  const update = useCallback((next: Queued<T>[]) => {
    queue.current = next;
    setOps(next);
  }, []);

  const sendAll = useCallback(async () => {
    if (sending.current) return;
    sending.current = true;
    let retryMs = FIRST_RETRY_MS;
    while (queue.current.length > 0) {
      if (gatherMs > 0) await sleep(gatherMs);
      const sent = queue.current.slice(0, atOnce);
      const answer = await perform(sent);
      if (answer) {
        update(queue.current.filter((op) => !sent.some(({ opId }) => opId === op.opId)));
        retryMs = FIRST_RETRY_MS;
        continue;
      }
      if (!mounted.current) break;
      await sleep(retryMs);
      retryMs = Math.min(MAX_RETRY_MS, retryMs * 2);
    }
    sending.current = false;
    if (queue.current.length === 0) for (const tell of whenEmpty.current.splice(0)) tell();
  }, [atOnce, gatherMs, perform, update]);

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

  /** Resolves when everything in it has an answer: for what depends on how it leaves the café. */
  const settled = useCallback(
    () => (queue.current.length === 0 ? Promise.resolve() : new Promise<void>((resolve) => whenEmpty.current.push(resolve))),
    [],
  );

  return { ops, push, waiting, settled };
}
