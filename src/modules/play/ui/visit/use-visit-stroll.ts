"use client";

import { useRef } from "react";
import { useStroll } from "../presence/use-stroll";

type VisitStrollOptions = {
  hostId: string;
  visitorId: string;
  /** What the visit's snapshot says: it knows first when the café closes by itself. */
  isOpen: boolean;
  notify: (text: string) => void;
  /** The host opened or closed since that snapshot. */
  onOpeningChange: () => void;
};

/**
 * Walking around a neighbor's café. The server keeps who is at the door of a
 * closed one there, and brings them in when the owner opens. It does not know
 * yet of a café that closed by itself, so the screen goes to the door.
 */
export function useVisitStroll({ hostId, visitorId, isOpen, notify, onOpeningChange }: VisitStrollOptions) {
  /** As in the last answer. A café that closed by itself stays open there until its owner is back, so only a change counts. */
  const savedOpen = useRef<boolean | null>(null);
  return useStroll({
    hostId,
    playerId: visitorId,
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
