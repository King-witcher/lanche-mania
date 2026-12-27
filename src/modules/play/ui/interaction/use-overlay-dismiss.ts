"use client";

import { useEffect } from "react";
import { isDraft } from "./overlay";

/** Tooltips close by themselves after `tipMs`; Esc closes whatever is open, but a letter or a present being written decides by itself. `close` must be stable. */
export function useOverlayDismiss(overlay: { kind: string } | null, close: () => void, tipMs: number) {
  useEffect(() => {
    if (overlay?.kind !== "item-tip") return;
    const timer = setTimeout(close, tipMs);
    return () => clearTimeout(timer);
  }, [overlay, close, tipMs]);

  useEffect(() => {
    if (!overlay) return;
    // Capture phase: Esc closes the open dialog first, before leaving edit/place mode.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (!isDraft(overlay)) close();
    };
    window.addEventListener("keydown", onKey, { capture: true });
    return () => window.removeEventListener("keydown", onKey, { capture: true });
  }, [overlay, close]);
}
