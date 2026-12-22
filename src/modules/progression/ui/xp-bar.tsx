"use client";

export type XpBarProps = {
  level: number;
  xp: number;
  xpForCurrentLevel: number;
  /** null at the maximum level. */
  xpForNextLevel: number | null;
};

export function XpBar({ level, xp, xpForCurrentLevel, xpForNextLevel }: XpBarProps) {
  const span = xpForNextLevel === null ? 0 : xpForNextLevel - xpForCurrentLevel;
  const ratio = span > 0 ? Math.min(1, Math.max(0, (xp - xpForCurrentLevel) / span)) : 1;
  const label = xpForNextLevel === null ? `${xp} XP (máximo)` : `${xp} / ${xpForNextLevel} XP`;

  return (
    <span className="flex items-center gap-1.5">
      <span className="gm-icon gm-icon-level gm-title grid size-14 place-items-center text-2xl leading-none text-[#4a2e1b]">
        {level}
      </span>
      <span className="flex w-32 flex-col gap-0.5 sm:w-40">
        <span className="gm-title text-sm leading-tight text-[#4a2e1b]">Nível {level}</span>
        <span className="gm-bar">
          <span className="gm-bar-fill" style={{ width: `${ratio * 100}%` }} />
        </span>
        <span className="text-xs leading-tight font-bold text-[#4a2e1b]/75 tabular-nums">{label}</span>
      </span>
    </span>
  );
}
