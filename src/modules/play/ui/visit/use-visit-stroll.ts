"use client";

import { useRef, useState } from "react";
import { destinationOf, type Tile } from "@/modules/social/client";
import { ownerSpot } from "../../domain/owner-spot";
import type { PersonView, PresenceView } from "../../application/contracts/presence";
import type { VisitSnapshot } from "../../application/contracts/visit-snapshot";
import { serverPresence } from "../presence/presence-client";
import { residentPresence } from "../presence/resident-presence";
import { useStroll } from "../presence/use-stroll";

type VisitStrollOptions = { snapshot: VisitSnapshot; notify: (text: string) => void };

/** Walking around a neighbor's café. An owner who is not playing is there too, standing still. */
export function useVisitStroll({ snapshot, notify }: VisitStrollOptions) {
  const { player } = snapshot.visitor;
  // Each visit has a screen of its own: the host never changes.
  const [atResident] = useState(() =>
    snapshot.host.isResident
      ? residentPresence(snapshot.cafe, { id: player.id, name: player.displayName, avatarKey: player.avatarKey })
      : null,
  );
  const [link] = useState(() => atResident ?? serverPresence(snapshot.host.id));
  /** Where the owner was when they stopped playing during this visit: they stay there. */
  const ownerLeftAt = useRef<Tile | null>(null);
  const stroll = useStroll({
    link,
    playerId: player.id,
    notify,
    alsoThere: (presence) => {
      const owner = presence.people.find(({ isHost }) => isHost);
      if (owner) ownerLeftAt.current = destinationOf(owner);
      else if (presence.isHostOut) ownerLeftAt.current = null;
      return idleOwner(snapshot, presence, ownerLeftAt.current);
    },
  });
  /** After an order. A player's café needs no telling: the server knows. */
  return { ...stroll, onOrdered: atResident?.serve };
}

/** Null when they are there themselves, or at somebody else's café. */
function idleOwner({ cafe, host }: VisitSnapshot, { isHostOut, people }: PresenceView, leftAt: Tile | null): PersonView | null {
  if (isHostOut || people.some(({ isHost }) => isHost)) return null;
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
