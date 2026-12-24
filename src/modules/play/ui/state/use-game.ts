"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ActionResult, GameSnapshot } from "../../application/snapshot";
import { syncGame } from "../actions";
import { addGuests, guestsFromSync, withoutHeld, type HallGuest } from "./hall-guests";
import { syncToasts } from "./sync-summary";
import { useServerClock } from "./use-server-clock";
import { useToasts, type ToastInput } from "./use-toasts";

const SYNC_EVERY_MS = 15_000;
const OFFLINE_MESSAGE = "Sem conexão com o servidor. Tentando de novo em instantes.";

export type RunAction = (action: () => Promise<ActionResult>) => Promise<ActionResult | null>;

function snapshotToasts(snapshot: GameSnapshot): ToastInput[] {
  return [
    ...syncToasts(snapshot.lastSync, snapshot.serverNow),
    ...snapshot.notices.map((text) => ({ text, tone: "celebrate" as const })),
  ];
}

/**
 * Owns the snapshot on the client. Player actions run one at a time
 * (`pending`); background syncs never block them, and the state of a response
 * older than the last adopted one is discarded, so a slow sync cannot undo an
 * action. What happened in its interval is still shown: no other response tells it.
 *
 * The returned `snapshot` leaves out what the `guests` in the hall have not
 * paid yet; the scene calls `settleGuest` as each one finishes eating.
 */
export function useGame(initialSnapshot: GameSnapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [guests, setGuests] = useState<HallGuest[]>(() => guestsFromSync(initialSnapshot.lastSync, initialSnapshot.serverNow));
  const [missedBefore] = useState(() => {
    const { dining, lastSync } = initialSnapshot;
    return dining.customersMissedTotal - lastSync.customersMissed - lastSync.customersForgiven;
  });
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);
  /** Server time of the state on the screen. */
  const adoptedAt = useRef(initialSnapshot.serverNow);
  const lastPageSnapshot = useRef(initialSnapshot);
  const shownBefore = useRef(false);
  const clock = useServerClock(initialSnapshot.serverNow);
  const { toasts, push, dismiss } = useToasts(snapshotToasts(initialSnapshot));
  const { adopt: adoptClock } = clock;

  const adopt = useCallback(
    (next: GameSnapshot, sentAt?: number) => {
      if (next.serverNow >= adoptedAt.current) {
        adoptedAt.current = next.serverNow;
        setSnapshot(next);
        adoptClock(next.serverNow, sentAt);
      }
      setGuests((current) => addGuests(current, next.lastSync, next.serverNow));
      for (const toast of snapshotToasts(next)) push(toast.text, toast.tone);
    },
    [adoptClock, push],
  );

  // Back from another page, Next shows this same screen again, now with what the page has just loaded (and saved).
  useEffect(() => {
    if (lastPageSnapshot.current === initialSnapshot) return;
    lastPageSnapshot.current = initialSnapshot;
    adopt(initialSnapshot);
  }, [initialSnapshot, adopt]);

  const request = useCallback(
    async (action: () => Promise<ActionResult>): Promise<ActionResult | null> => {
      const sentAt = Date.now();
      let result: ActionResult;
      try {
        result = await action();
      } catch {
        push(OFFLINE_MESSAGE, "error");
        return null;
      }
      if (!result.ok) push(result.error, "error");
      if (result.snapshot) adopt(result.snapshot, sentAt);
      return result;
    },
    [adopt, push],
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
    // Back from another page: Next kept this one, with the snapshot it had when it was left.
    if (shownBefore.current) sync();
    shownBefore.current = true;
    const timer = setInterval(sync, SYNC_EVERY_MS);
    window.addEventListener("focus", sync);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [request]);

  const settleGuest = useCallback((guestId: string) => {
    setGuests((current) => (current.some((guest) => guest.id === guestId) ? current.filter((guest) => guest.id !== guestId) : current));
  }, []);
  const shown = useMemo(() => withoutHeld(snapshot, guests), [snapshot, guests]);

  return {
    snapshot: shown,
    guests,
    /** Customers who found no food since the screen opened. */
    missed: snapshot.dining.customersMissedTotal - missedBefore,
    settleGuest,
    nowMs: clock.nowMs,
    pending,
    run,
    toasts,
    pushToast: push,
    dismissToast: dismiss,
  };
}
