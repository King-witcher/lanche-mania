"use client";

import { useEffect, useRef } from "react";
import type { GameSnapshot } from "../../application/snapshot";
import { giftNewsText, wrappedGifts } from "./gift-text";

/** Tells about each wrapped present once per screen. `enabled`: a beginner cannot open the mailbox yet, and hears of it later. */
export function useGiftNews({ gifts: { received }, neighbors }: Pick<GameSnapshot, "gifts" | "neighbors">, enabled: boolean, celebrate: (text: string) => void) {
  const told = useRef(new Set<string>());
  useEffect(() => {
    if (!enabled) return;
    const fresh = wrappedGifts(received).filter(({ id }) => !told.current.has(id));
    for (const { id } of fresh) told.current.add(id);
    const text = giftNewsText(fresh, neighbors);
    if (text) celebrate(text);
  }, [received, neighbors, enabled, celebrate]);
}
