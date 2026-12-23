"use client";

import { XP_BOOST_MULTIPLIER } from "@/modules/catalog";

export type XpBarProps = {
  level: number;
  xp: number;
  xpForCurrentLevel: number;
  /** null at the maximum level. */
  xpForNextLevel: number | null;
  /** Sales are giving double XP. */
  boosted?: boolean;
};

/** The level's badge over the start of its bar. It has its own outline, so it goes anywhere, even over the scene. */
export function XpBar({ level, xp, xpForCurrentLevel, xpForNextLevel, boosted }: XpBarProps) {
  const span = xpForNextLevel === null ? 0 : xpForNextLevel - xpForCurrentLevel;
  const ratio = span > 0 ? Math.min(1, Math.max(0, (xp - xpForCurrentLevel) / span)) : 1;
  const label = xpForNextLevel === null ? "Nível máximo" : `${format(xp)} / ${format(xpForNextLevel)} XP`;

  return (
    <span className="flex items-center">
      <span className="gm-icon gm-icon-level gm-title relative z-10 grid size-14 place-items-center text-2xl leading-none text-[#4a2e1b]">
        {level}
      </span>
      <span className="relative -ml-3 w-44 sm:w-60">
        <span className="gm-bar h-6.5!">
          <span className="gm-bar-fill" style={{ width: `${ratio * 100}%` }} />
        </span>
        <span className="gm-title absolute inset-0 grid place-items-center pl-2 text-sm leading-none text-[#3b2414] tabular-nums">{label}</span>
        {boosted && (
          <span className="gm-title absolute -right-1 -bottom-2.5 rounded-full bg-[#4a2e1b] px-1.5 text-[0.6875rem] text-[#f8c945]">
            {XP_BOOST_MULTIPLIER}× XP
          </span>
        )}
      </span>
    </span>
  );
}

const format = (value: number) => value.toLocaleString("pt-BR");
