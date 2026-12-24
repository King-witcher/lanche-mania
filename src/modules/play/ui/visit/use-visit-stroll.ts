"use client";

import { useRef, useState } from "react";
import type { VisitSnapshot } from "../../application/visit-snapshot";
import { serverPresence } from "../presence/presence-client";
import { residentPresence } from "../presence/resident-presence";
import { useStroll } from "../presence/use-stroll";

type VisitStrollOptions = {
  /** Knows first when the café closes by itself. */
  snapshot: VisitSnapshot;
  notify: (text: string) => void;
  /** The host opened or closed since that snapshot. */
  onOpeningChange: () => void;
};

/**
 * Walking around a neighbor's café. The server keeps who is at the door of a
 * closed one there, and brings them in when the owner opens. It does not know
 * yet of a café that closed by itself, so the screen goes to the door.
 */
export function useVisitStroll({ snapshot, notify, onOpeningChange }: VisitStrollOptions) {
  const { isOpen } = snapshot.dining.opening;
  const { player } = snapshot.visitor;
  // Each visit has a screen of its own: the host never changes.
  const [link] = useState(() =>
    snapshot.host.isResident
      ? residentPresence(snapshot.cafe, { id: player.id, name: player.displayName, avatarKey: player.avatarKey })
      : serverPresence(snapshot.host.id),
  );
  /** As in the last answer. A café that closed by itself stays open there until its owner is back, so only a change counts. */
  const savedOpen = useRef<boolean | null>(null);
  return useStroll({
    link,
    playerId: player.id,
    notify,
    nextStep: (isArrival) => {
      if (!isOpen) return { to: "door" };
      return isArrival ? { to: "inside" } : undefined;
    },
    onPresence: (presence) => {
      const before = savedOpen.current ?? isOpen;
      savedOpen.current = presence.isOpen;
      if (presence.isOpen !== before) onOpeningChange();
    },
  });
}
