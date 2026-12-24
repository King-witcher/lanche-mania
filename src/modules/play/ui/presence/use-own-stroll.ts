"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { CafeView } from "@/modules/cafe/client";
import type { ScenePerson } from "../scene/types";
import { serverPresence } from "./presence-client";
import { isAtDoor } from "./scene-people";
import { stepAside } from "./step-aside";
import { useStroll } from "./use-stroll";

/** Often enough to stay there, and to see a neighbor come in. */
const ALONE_MS = 3_000;

type OwnStrollOptions = {
  playerId: string;
  /** As the server has it. */
  cafe: CafeView;
  /** Not editing: people are in the room. */
  isPlaying: boolean;
  notify: (text: string) => void;
};

/** The player walking around their own café, open or closed, and the neighbors visiting it; each arrival is announced once. */
export function useOwnStroll({ playerId, cafe, isPlaying, notify }: OwnStrollOptions) {
  const known = useRef<ReadonlySet<string>>(new Set());
  const announce = useCallback(
    (people: readonly ScenePerson[]) => {
      const visitors = people.filter(({ isMe }) => !isMe);
      for (const visitor of visitors) if (!known.current.has(visitor.id)) notify(arrivalText(visitor));
      known.current = new Set(visitors.map(({ id }) => id));
    },
    [notify],
  );

  const link = useMemo(() => serverPresence(playerId), [playerId]);
  const stroll = useStroll({
    link,
    playerId,
    aloneMs: ALONE_MS,
    nextStep: (isArrival) => (isArrival ? { to: "inside" } : undefined),
    onPresence: (_, people) => announce(people),
    notify,
  });

  const { people, walkTo } = stroll;
  useEffect(() => {
    const me = isPlaying && people.find(({ isMe }) => isMe);
    const cell = me && stepAside(cafe, me);
    if (cell) void walkTo({ to: "cell", x: cell.x, y: cell.y });
  }, [cafe, isPlaying, people, walkTo]);

  return stroll;
}

const arrivalText = (person: ScenePerson) =>
  isAtDoor(person) ? `${person.name} está na porta, mas a lanchonete está fechada.` : `${person.name} veio visitar a sua lanchonete!`;
