"use client";

import { useCallback, useEffect, useRef } from "react";
import { findSurface } from "@/modules/catalog";
import type { KitchenActions } from "../interaction/use-kitchen-actions";
import type { LayoutActions } from "../interaction/use-layout-actions";
import type { ScreenModeApi } from "../interaction/use-screen-mode";
import type { ToastTone } from "../state/use-toasts";
import type { TryOn } from "./try-on";

type Deps = {
  modeApi: ScreenModeApi;
  kitchen: KitchenActions;
  layout: LayoutActions;
  /** Closes the panel the player came from. */
  closePanel: () => void;
  notify: (text: string, tone: ToastTone) => void;
};

/** From a panel to the room with something new in it, and out of there: back to the panel, or staying with what they saw. */
export function useTryOn({ modeApi, kitchen, layout, closePanel, notify }: Deps) {
  const { mode, current, startTryOn, back } = modeApi;
  const tryOn = mode.kind === "try-on" ? mode.tryOn : null;
  const isOn = tryOn !== null;
  const opener = useRef<Element | null>(null);

  const start = useCallback(
    (next: TryOn) => {
      opener.current = document.activeElement;
      startTryOn(next);
    },
    [startTryOn],
  );

  // Back in the panel, the player goes on from the button they had pressed.
  useEffect(() => {
    if (!isOn && opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true });
  }, [isOn]);

  const buySurface = async (surfaceKey: string) => {
    const result = await layout.chooseSurface(surfaceKey);
    if (result?.ok) notify(`${findSurface(surfaceKey)?.name} já está na sua sala!`, "success");
    return result?.ok ?? false;
  };

  /** Has it for real, and stays in the room. */
  const take = async () => {
    if (!tryOn) return;
    const isTaken = await (tryOn.kind === "swap" ? kitchen.swap(tryOn.swap) : buySurface(tryOn.surfaceKey));
    const now = current();
    // Who went back to the panel meanwhile stays there.
    if (!isTaken || now.kind !== "try-on" || now.tryOn !== tryOn) return;
    closePanel();
    back();
  };

  return { tryOn, start, take, back };
}
