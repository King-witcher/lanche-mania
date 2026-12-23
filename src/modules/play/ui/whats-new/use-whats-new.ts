"use client";

import { useCallback, useEffect, useMemo, useSyncExternalStore } from "react";
import { RELEASES, type Release } from "@/modules/catalog";
import { isNewcomer, unseenReleases } from "./unseen-releases";

const LATEST_VERSION = RELEASES[0]?.version ?? 0;
const CHANGE_EVENT = "lanche-mania:seen-release-change";
const storageKey = (playerId: string) => `lanche-mania:seen-release:${playerId}`;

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

function write(playerId: string, version: number) {
  localStorage.setItem(storageKey(playerId), String(version));
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * The releases still to be shown to the player, remembered per browser like the
 * level-ups. They only count as seen when the dialog is dismissed.
 */
export function useWhatsNew(playerId: string, level: number): { releases: readonly Release[]; dismiss: () => void } {
  const seen = useSyncExternalStore<number | null | undefined>(
    subscribe,
    () => read(playerId),
    // The server cannot tell what was seen, so there it shows nothing.
    () => undefined,
  );

  // Who starts today gets only what comes from now on, even after leveling up.
  useEffect(() => {
    if (isNewcomer(read(playerId), level)) write(playerId, LATEST_VERSION);
  }, [playerId, level]);

  const releases = useMemo(() => (seen === undefined ? [] : unseenReleases(RELEASES, seen, level)), [seen, level]);
  const dismiss = useCallback(() => write(playerId, LATEST_VERSION), [playerId]);
  return { releases, dismiss };
}
