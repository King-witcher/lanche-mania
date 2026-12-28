"use client";

import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

type PinnedCard = {
  /** Around the button and its card: a press anywhere else closes it. */
  rootRef: RefObject<HTMLDivElement | null>;
  pinned: boolean;
  toggle: () => void;
  close: () => void;
};

/** A card of the HUD that a click opens beside its button, until a click outside or Esc. */
export function usePinnedCard(): PinnedCard {
  const [pinned, setPinned] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const toggle = useCallback(() => setPinned((value) => !value), []);
  const close = useCallback(() => {
    // What had the focus goes away with the card: the button that opened it, always the first, takes it back.
    if (rootRef.current?.contains(document.activeElement)) rootRef.current.querySelector("button")?.focus();
    setPinned(false);
  }, []);

  useEffect(() => {
    if (!pinned) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setPinned(false);
    };
    // Capture phase: Esc closes the card first, before leaving the layout editor.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey, { capture: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey, { capture: true });
    };
  }, [pinned, close]);

  return { rootRef, pinned, toggle, close };
}
