"use client";

import { useCallback, useEffect, useMemo } from "react";
import { RELEASES, type Release } from "@/modules/catalog";
import { browserStore, useBrowserValue } from "../kit/browser-store";
import { isNewcomer, unseenReleases } from "./unseen-releases";

const LATEST_VERSION = RELEASES[0]?.version ?? 0;

const versionIn = (stored: string | null): number | null => (stored === null ? null : Number(stored));

/**
 * The releases still to be shown to the player, remembered per browser like the
 * level-ups. They only count as seen when the dialog is dismissed.
 */
export function useWhatsNew(playerId: string, level: number): { releases: readonly Release[]; dismiss: () => void } {
  const store = useMemo(() => browserStore(`lanche-mania:seen-release:${playerId}`), [playerId]);
  const stored = useBrowserValue(store);

  // Who starts today gets only what comes from now on, even after leveling up.
  useEffect(() => {
    if (isNewcomer(versionIn(store.read()), level)) store.write(String(LATEST_VERSION));
  }, [store, level]);

  const releases = useMemo(() => (stored === undefined ? [] : unseenReleases(RELEASES, versionIn(stored), level)), [stored, level]);
  const dismiss = useCallback(() => store.write(String(LATEST_VERSION)), [store]);
  return { releases, dismiss };
}
