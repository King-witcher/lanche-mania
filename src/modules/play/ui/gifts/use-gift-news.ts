"use client";

import { useEffect, useRef } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { giftNewsText, wrappedGifts } from "./gift-text";

/**
 * Tells about each wrapped present once per screen; clicking the notice opens it (the first, if many came).
 * `enabled`: it waits for the player to be able to open one: past the tutorial, with nothing else open.
 */
export function useGiftNews({ gifts: { received }, neighbors }: Pick<GameSnapshot, "gifts" | "neighbors">, enabled: boolean, celebrate: (text: string, giftId: string) => void) {
  const told = useRef(new Set<string>());
  useEffect(() => {
    if (!enabled) return;
    const fresh = wrappedGifts(received).filter(({ id }) => !told.current.has(id));
    for (const { id } of fresh) told.current.add(id);
    const text = giftNewsText(fresh, neighbors);
    if (text) celebrate(text, fresh[0].id);
  }, [received, neighbors, enabled, celebrate]);
}
