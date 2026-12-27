"use client";

import { type RefObject, useEffect, useRef } from "react";

/**
 * What the player is writing to a neighbor, with a letter or a present. `useOverlayDismiss` leaves Esc to it,
 * which only closes it while there is nothing to lose. Answers whether it is still open: closed while it
 * was on its way, something else may be open by the time the server answers. `onClose` must be stable.
 */
export function useDraft(isBlank: boolean, onClose: () => void): RefObject<boolean> {
  const isOpen = useRef(true);
  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
    };
  }, []);

  useEffect(() => {
    if (!isBlank) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isBlank, onClose]);
  return isOpen;
}
