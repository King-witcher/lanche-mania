"use client";

import { useEffect, useRef } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { letterNewsText, unreadLetters } from "./letter-text";

/** Tells about each unread letter once per screen. `enabled`: a beginner cannot open the mailbox yet, and hears of it later. */
export function useLetterNews({ letters, neighbors }: Pick<GameSnapshot, "letters" | "neighbors">, enabled: boolean, celebrate: (text: string) => void) {
  const told = useRef(new Set<string>());
  useEffect(() => {
    if (!enabled) return;
    const fresh = unreadLetters(letters).filter(({ id }) => !told.current.has(id));
    for (const { id } of fresh) told.current.add(id);
    const text = letterNewsText(fresh, neighbors);
    if (text) celebrate(text);
  }, [letters, neighbors, enabled, celebrate]);
}
