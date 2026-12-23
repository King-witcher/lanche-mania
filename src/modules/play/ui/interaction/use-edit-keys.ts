"use client";

import { useEffect } from "react";
import type { LayoutActions } from "./use-layout-actions";
import type { ScreenModeApi } from "./use-screen-mode";

type Deps = { enabled: boolean; modeApi: ScreenModeApi; layout: LayoutActions; askToSell: (itemId: string) => void };

/** Editor shortcuts: R turns, G stores, Enter places, Delete sells, Ctrl/Cmd+Z undoes, Esc goes one step back (also puts a supply down). */
export function useEditKeys({ enabled, modeApi, layout, askToSell }: Deps): void {
  const { mode, rotatePlacement, back } = modeApi;
  const { rotateItem, storeItem, confirmPlacement, undo } = layout;

  useEffect(() => {
    if (!enabled || mode.kind === "play") return;
    const placing = mode.kind === "place";
    const selectedId = mode.kind === "edit" ? mode.selectedId : null;

    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.target instanceof HTMLInputElement) return;
      const key = event.key.toLowerCase();
      if (event.ctrlKey || event.metaKey) {
        if (key !== "z" || event.shiftKey || mode.kind !== "edit") return;
        event.preventDefault();
        undo();
        return;
      }
      // Holding a key may turn an item many times, but must not buy or sell many.
      if (event.repeat && key !== "r") return;
      if (key === "escape") back();
      else if (key === "r" && placing) rotatePlacement();
      else if (key === "r" && selectedId) rotateItem(selectedId);
      else if (key === "g" && selectedId) storeItem(selectedId);
      else if ((key === "delete" || key === "backspace") && selectedId) askToSell(selectedId);
      // Enter on a focused button already clicks that button.
      else if (key === "enter" && placing && !mode.held && !(event.target instanceof HTMLButtonElement)) confirmPlacement();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled, mode, back, rotatePlacement, rotateItem, storeItem, confirmPlacement, undo, askToSell]);
}
