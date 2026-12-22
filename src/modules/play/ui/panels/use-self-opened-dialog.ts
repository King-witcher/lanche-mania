"use client";

import { useEffect, useState } from "react";

const IGNORE_CLICKS_MS = 500;

/**
 * For a dialog that opens by itself: a click aimed at the scene must not close
 * it unseen, so nothing counts until `ready`. Esc closes it from then on.
 */
export function useSelfOpenedDialog(onClose: () => void): { ready: boolean; close: () => void } {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), IGNORE_CLICKS_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ready, onClose]);

  return { ready, close: () => ready && onClose() };
}
