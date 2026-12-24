"use client";

import { useRef, useState } from "react";
import { destinationOf, type Tile } from "@/modules/social/client";
import { ownerSpot } from "../../application/neighbors/owner-spot";
import type { PersonView, PresenceView } from "../../application/presence";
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
 * An owner who is not playing is there too, standing still in the open café.
 */
export function useVisitStroll({ snapshot, notify, onOpeningChange }: VisitStrollOptions) {
  const { isOpen } = snapshot.dining.opening;
  const { player } = snapshot.visitor;
  // Each visit has a screen of its own: the host never changes.
  const [atResident] = useState(() =>
    snapshot.host.isResident
      ? residentPresence(snapshot.cafe, { id: player.id, name: player.displayName, avatarKey: player.avatarKey })
      : null,
  );
  const [link] = useState(() => atResident ?? serverPresence(snapshot.host.id));
  /** As in the last answer. A café that closed by itself stays open there until its owner is back, so only a change counts. */
  const savedOpen = useRef<boolean | null>(null);
  /** Where the owner was when they stopped playing during this visit: they stay there. */
  const ownerLeftAt = useRef<Tile | null>(null);
  const stroll = useStroll({
    link,
    playerId: player.id,
    notify,
    nextStep: (isArrival) => {
      if (!isOpen) return { to: "door" };
      return isArrival ? { to: "inside" } : undefined;
    },
    alsoThere: (presence) => {
      const owner = presence.people.find(({ isHost }) => isHost);
      if (owner) ownerLeftAt.current = destinationOf(owner);
      else if (presence.isHostOut) ownerLeftAt.current = null;
      return isOpen ? idleOwner(snapshot, presence, ownerLeftAt.current) : null;
    },
    onPresence: (presence) => {
      const before = savedOpen.current ?? isOpen;
      savedOpen.current = presence.isOpen;
      if (presence.isOpen !== before) onOpeningChange();
    },
  });
  /** After an order. A player's café needs no telling: the server knows. */
  return { ...stroll, onOrdered: atResident?.serve };
}

/** Null when they are there themselves, or at somebody else's café. */
function idleOwner({ cafe, host }: VisitSnapshot, { isOpen, isHostOut, people }: PresenceView, leftAt: Tile | null): PersonView | null {
  if (!isOpen || isHostOut || people.some(({ isHost }) => isHost)) return null;
  const spot = leftAt ?? ownerSpot(cafe, host.id);
  return (
    spot && {
      id: host.id,
      name: host.displayName,
      avatarKey: host.avatarKey,
      isHost: true,
      path: [spot],
      startedAt: 0,
      meal: null,
      words: null,
    }
  );
}
