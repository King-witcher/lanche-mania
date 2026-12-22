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
  const ratio = span > 0 ? Math.min(1, (xp - xpForCurrentLevel) / span) : 1;
  const label = xpForNextLevel === null ? `${xp} XP (máximo)` : `${xp} / ${xpForNextLevel} XP`;

  return (
    <div className="flex items-center gap-2" title={label}>
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-500 text-sm font-bold text-white shadow">
        {level}
      </span>
      <div className="flex min-w-32 flex-col gap-0.5">
        <div className="h-2.5 overflow-hidden rounded-full bg-amber-100">
          <div className="h-full rounded-full bg-amber-500 transition-[width]" style={{ width: `${ratio * 100}%` }} />
        </div>
        <span className="text-xs text-amber-900/80">{label}</span>
      </div>
    </div>
  );
}
