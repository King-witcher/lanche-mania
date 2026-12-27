"use client";

import { useCallback, useMemo } from "react";
import type { GameSnapshot } from "../../application/contracts/snapshot";
import { browserStore, useBrowserValue } from "../kit/browser-store";
import { GOAL_SECTIONS, goalIds, type GoalSection } from "./goal-sections";

/**
 * Which goals the player already looked at, remembered per browser: a new one
 * puts a dot on the missions button and on its section until it is seen.
 */
export function useSeenGoals({ player, progress, challenges }: GameSnapshot) {
  const store = useMemo(() => browserStore(`lanche-mania:seen-goals:${player.id}`), [player.id]);
  const stored = useBrowserValue(store);

  const news = useMemo((): Record<GoalSection, boolean> => {
    // On the server nothing is known, so nothing is new.
    if (stored === undefined || progress.learning) return { today: false, more: false };
    const seen = new Set((stored ?? "").split(","));
    const hasNews = (section: GoalSection) => goalIds(section, { progress, challenges }).some((id) => !seen.has(id));
    return { today: hasNews("today"), more: hasNews("more") };
  }, [stored, progress, challenges]);

  const markSeen = useCallback(
    (section: GoalSection) => {
      const before = store.read() ?? "";
      const seen = before.split(",");
      // Only what is still open is worth remembering.
      const open = GOAL_SECTIONS.flatMap((s) => goalIds(s, { progress, challenges }));
      const shown = goalIds(section, { progress, challenges });
      const next = open.filter((id) => shown.includes(id) || seen.includes(id)).join(",");
      if (next !== before) store.write(next);
    },
    [store, progress, challenges],
  );

  return { news, markSeen };
}

export type SeenGoals = ReturnType<typeof useSeenGoals>;
