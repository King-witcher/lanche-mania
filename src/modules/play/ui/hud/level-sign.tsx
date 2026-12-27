"use client";

import type { ReactNode } from "react";
import { type LevelProgressView, XpBar } from "@/modules/progression/client";
import { formatCoins } from "@/modules/economy/client";
import { InfoPopover } from "../kit/info-popover";

type LevelSignProps = {
  /** Name of the café, over the bar. */
  title: string;
  progress: LevelProgressView;
  /** Sales are giving double XP. */
  boosted?: boolean;
  /** Ends the accessible name: what a click does. */
  hint?: string;
  onOpen?: () => void;
  /** The card shown on hover. */
  children: ReactNode;
};

/** Whose café this is and how far it got, straight over the scene. */
export function LevelSign({ title, progress, boosted = false, hint = "", onOpen, children }: LevelSignProps) {
  const { level, xp, xpForCurrentLevel, xpForNextLevel } = progress;
  // The button's name replaces what the bar shows, so it carries the numbers too.
  const label = `Nível ${level}: ${formatCoins(xp)} de ${formatCoins(xpForNextLevel)} XP${boosted ? ", em dobro agora" : ""}${hint && `. ${hint}`}`;
  return (
    <div className="relative pt-3">
      <p className="gm-title gm-outlined pointer-events-none absolute top-0 left-16 z-10 max-w-36 truncate px-0.5 leading-tight sm:max-w-56 sm:text-lg">
        {title}
      </p>
      <InfoPopover label={label} triggerClassName="rounded-full text-left hover:brightness-105" fit onOpen={onOpen} trigger={<XpBar level={level} xp={xp} xpForCurrentLevel={xpForCurrentLevel} xpForNextLevel={xpForNextLevel} boosted={boosted} />}>
        {children}
      </InfoPopover>
    </div>
  );
}
