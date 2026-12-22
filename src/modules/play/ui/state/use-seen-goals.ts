"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { GameSnapshot } from "../../application/snapshot";
import { GOAL_SECTIONS, goalIds, type GoalSection } from "./goal-sections";

const CHANGE_EVENT = "lanche-mania:seen-goals-change";
const storageKey = (playerId: string) => `lanche-mania:seen-goals:${playerId}`;

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

const read = (playerId: string) => localStorage.getItem(storageKey(playerId)) ?? "";

/**
 * Which goals the player already looked at, remembered per browser: a new one
 * puts a dot on the missions button and on its section until it is seen.
 */
export function useSeenGoals({ player, progress, challenges }: GameSnapshot) {
  // On the server nothing is known, so nothing is new.
  const stored = useSyncExternalStore<string | null>(subscribe, () => read(player.id), () => null);

  const news = useMemo((): Record<GoalSection, boolean> => {
    if (stored === null || progress.learning) return { today: false, more: false };
    const seen = new Set(stored.split(","));
    const hasNews = (section: GoalSection) => goalIds(section, { progress, challenges }).some((id) => !seen.has(id));
    return { today: hasNews("today"), more: hasNews("more") };
  }, [stored, progress, challenges]);

  const markSeen = useCallback(
    (section: GoalSection) => {
      const seen = read(player.id).split(",");
      // Only what is still open is worth remembering.
      const open = GOAL_SECTIONS.flatMap((s) => goalIds(s, { progress, challenges }));
      const shown = goalIds(section, { progress, challenges });
      const next = open.filter((id) => shown.includes(id) || seen.includes(id)).join(",");
      if (next === read(player.id)) return;
      localStorage.setItem(storageKey(player.id), next);
      window.dispatchEvent(new Event(CHANGE_EVENT));
    },
    [player.id, progress, challenges],
  );

  return { news, markSeen };
}

export type SeenGoals = ReturnType<typeof useSeenGoals>;
