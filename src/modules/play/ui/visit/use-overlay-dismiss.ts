"use client";

import { useEffect } from "react";
import type { VisitOverlay } from "./visit-overlay";

const TOOLTIP_MS = 4_000;

/** Tooltips close by themselves; Esc closes whatever is open. */
export function useOverlayDismiss(overlay: VisitOverlay, close: () => void) {
  useEffect(() => {
    if (overlay?.kind !== "item-tip") return;
    const timer = setTimeout(close, TOOLTIP_MS);
    return () => clearTimeout(timer);
  }, [overlay, close]);

  useEffect(() => {
    if (!overlay) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      close();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [overlay, close]);
}
