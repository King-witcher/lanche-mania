"use client";

import { useEffect, useRef, useState } from "react";
import type { ScenePerson } from "../scene/types";
import { askPresence } from "./presence-client";
import { isAtDoor, scenePeople } from "./scene-people";

/** Somebody there: often enough to follow their steps. Nobody: only often enough to see them come in. */
const EVERY_MS = { visited: 1_000, alone: 3_000 };

const NOBODY: readonly ScenePerson[] = [];

/** The neighbors walking around the player's own café right now; each arrival is announced once. */
export function useVisitors(notify: (text: string) => void): readonly ScenePerson[] {
  const [visitors, setVisitors] = useState(NOBODY);
  const known = useRef<ReadonlySet<string>>(new Set());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const look = async () => {
      const result = document.visibilityState === "visible" ? await askPresence() : null;
      if (stopped) return;
      if (result?.ok) {
        const people = scenePeople(result.presence, performance.now());
        for (const person of people) if (!known.current.has(person.id)) notify(arrivalText(person));
        known.current = new Set(people.map(({ id }) => id));
        setVisitors(people.length > 0 ? people : NOBODY);
      }
      timer = setTimeout(look, known.current.size > 0 ? EVERY_MS.visited : EVERY_MS.alone);
    };
    void look();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [notify]);

  return visitors;
}

const arrivalText = (person: ScenePerson) =>
  isAtDoor(person) ? `${person.name} está na porta, mas a lanchonete está fechada.` : `${person.name} veio visitar a sua lanchonete!`;
