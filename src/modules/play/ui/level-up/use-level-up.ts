"use client";

import { useCallback, useEffect, useMemo } from "react";
import { browserStore, useBrowserValue } from "../kit/browser-store";

/** Levels gained since the last celebration: `from` is the level already seen. */
export type LevelUp = { from: number; to: number };

/**
 * A level-up still to be celebrated. The last level seen is remembered per
 * browser, so one gained while the player was away (or closed the page on)
 * is not missed. It only counts as seen when the dialog is dismissed.
 * `known` is false while the page comes from the server, which cannot tell.
 */
export function useLevelUp(playerId: string, level: number): { levelUp: LevelUp | null; known: boolean; dismiss: () => void } {
  const store = useMemo(() => browserStore(`lanche-mania:seen-level:${playerId}`), [playerId]);
  const stored = useBrowserValue(store);

  // First time in this browser: nothing to celebrate, start from here. A level below the one seen never
  // overwrites it: Next keeps the pages the player left, and going back to one shows its old level until it syncs.
  useEffect(() => {
    if (store.read() === null) store.write(String(level));
  }, [store, level]);

  const dismiss = useCallback(() => store.write(String(level)), [store, level]);
  const levelUp = stored != null && Number(stored) < level ? { from: Number(stored), to: level } : null;
  return { levelUp, known: stored !== undefined, dismiss };
}
