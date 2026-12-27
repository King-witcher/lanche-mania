"use client";

import { useEffect, useRef, useState } from "react";
import { playGift, playUnwrap } from "../audio/use-sound-effects";

/** The least it shakes, however fast the server answers: the wait is half of the fun. */
const SHAKE_MS = 800;

/** `shaking` until the server says what is inside; `surprise` while it comes out, and only for whoever opens it now. */
export type Unwrapping = "still" | "shaking" | "surprise";

/** `onOpen` answers whether it was opened. `isRare`: it sounds richer. */
export function useUnwrapping(onOpen: () => Promise<boolean>, isRare: boolean): { unwrapping: Unwrapping; open: () => Promise<void> } {
  const [unwrapping, setUnwrapping] = useState<Unwrapping>("still");
  const isShown = useRef(true);
  useEffect(() => {
    isShown.current = true;
    return () => {
      isShown.current = false;
    };
  }, []);

  const open = async () => {
    setUnwrapping("shaking");
    playUnwrap();
    const shakeMs = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : SHAKE_MS;
    const [isOpen] = await Promise.all([onOpen(), new Promise((resolve) => setTimeout(resolve, shakeMs))]);
    // Closed in the meantime: it is in the chest, but nobody is looking.
    if (!isShown.current) return;
    setUnwrapping(isOpen ? "surprise" : "still");
    if (isOpen) playGift(isRare);
  };

  return { unwrapping, open };
}
