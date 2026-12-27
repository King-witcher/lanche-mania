"use client";

import { useCallback, useEffect, useSyncExternalStore } from "react";

const CHANGE_EVENT = "lanche-mania:seen-level-change";
const storageKey = (playerId: string) => `lanche-mania:seen-level:${playerId}`;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function read(playerId: string): number | null {
  const stored = localStorage.getItem(storageKey(playerId));
  return stored === null ? null : Number(stored);
}

function write(playerId: string, level: number) {
  localStorage.setItem(storageKey(playerId), String(level));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Levels gained since the last celebration: `from` is the level already seen. */
export type LevelUp = { from: number; to: number };

/**
 * A level-up still to be celebrated. The last level seen is remembered per
 * browser, so one gained while the player was away (or closed the page on)
 * is not missed. It only counts as seen when the dialog is dismissed.
 * `known` is false while the page comes from the server, which cannot tell.
 */
export function useLevelUp(playerId: string, level: number): { levelUp: LevelUp | null; known: boolean; dismiss: () => void } {
  const seen = useSyncExternalStore<number | null | undefined>(
    subscribe,
    () => read(playerId),
    () => undefined,
  );

  // First time in this browser: nothing to celebrate, start from here. A level below the one seen never
  // overwrites it: Next keeps the pages the player left, and going back to one shows its old level until it syncs.
  useEffect(() => {
    if (read(playerId) === null) write(playerId, level);
  }, [playerId, level]);

  const dismiss = useCallback(() => write(playerId, level), [playerId, level]);
  return { levelUp: seen != null && seen < level ? { from: seen, to: level } : null, known: seen !== undefined, dismiss };
}
