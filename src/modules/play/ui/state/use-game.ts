"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { syncGame } from "../actions";
import { useClock } from "../clock/use-clock";
import { addGuests, guestsFromSync, withoutHeld, type HallGuest } from "./hall-guests";
import { syncToasts } from "./sync-summary";
import { type Run, useServerLine } from "./use-server-line";
import { useToasts, type ToastInput } from "./use-toasts";

export type RunAction = Run<GameSnapshot>;

function snapshotToasts(snapshot: GameSnapshot): ToastInput[] {
  return [
    ...syncToasts(snapshot.lastSync, snapshot.serverNow),
    ...snapshot.notices.map((text) => ({ text, tone: "celebrate" as const })),
  ];
}

/**
 * Owns the snapshot on the client (`useServerLine` talks to the server). The
 * state of a response older than the last adopted one is discarded, so a slow
 * sync cannot undo an action. What happened in its interval is still shown: no
 * other response tells it.
 *
 * The returned `snapshot` leaves out what the `guests` in the hall have not
 * paid yet; the scene calls `settleGuest` as each one finishes eating.
 */
export function useGame(initialSnapshot: GameSnapshot) {
  const [snapshot, setSnapshot] = useState(initialSnapshot);
  const [guests, setGuests] = useState<HallGuest[]>(() => guestsFromSync(initialSnapshot.lastSync, initialSnapshot.serverNow));
  const adopted = useRef(initialSnapshot);
  const lastPageSnapshot = useRef(initialSnapshot);
  const clock = useClock();
  const { toasts, push, dismiss } = useToasts(snapshotToasts(initialSnapshot));

  const adopt = useCallback(
    (next: GameSnapshot, sent?: { at: number }) => {
      if (next.serverNow >= adopted.current.serverNow) {
        adopted.current = next;
        setSnapshot(next);
        clock.adopt(next.serverNow, sent?.at);
      }
      setGuests((current) => addGuests(current, next.lastSync, next.serverNow));
      for (const toast of snapshotToasts(next)) push(toast.text, toast.tone);
    },
    [clock, push],
  );

  // Back from another page, Next shows this same screen again, now with what the page has just loaded (and saved).
  useEffect(() => {
    if (lastPageSnapshot.current === initialSnapshot) return;
    lastPageSnapshot.current = initialSnapshot;
    adopt(initialSnapshot);
  }, [initialSnapshot, adopt]);

  const { run, pending } = useServerLine({ sync: syncGame, onSnapshot: adopt, notify: push });

  /** The last one the server sent, even before React draws it. */
  const latest = useCallback(() => adopted.current, []);
  const settleGuest = useCallback((guestId: string) => {
    setGuests((current) => (current.some((guest) => guest.id === guestId) ? current.filter((guest) => guest.id !== guestId) : current));
  }, []);
  const shown = useMemo(() => withoutHeld(snapshot, guests), [snapshot, guests]);

  return { snapshot: shown, latest, guests, settleGuest, pending, run, toasts, pushToast: push, dismissToast: dismiss };
}
