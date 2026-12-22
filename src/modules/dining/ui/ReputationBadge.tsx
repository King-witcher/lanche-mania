"use client";

import { clampReputation, MAX_REPUTATION } from "../domain/rules";

const STAR_COUNT = 5;

type ReputationBadgeProps = {
  /** 0..100 */
  reputation: number;
};

export function ReputationBadge({ reputation }: ReputationBadgeProps) {
  const percent = Math.round(clampReputation(reputation));

  return (
    <span className="gm-chip h-9 px-2 text-sm sm:h-10 sm:px-3 sm:text-base" aria-label={`Reputação: ${percent}%`}>
      <span aria-hidden className="relative flex">
        <Stars className="opacity-60 grayscale" />
        {/* Same row on top, cut at the exact percentage. */}
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(percent / MAX_REPUTATION) * 100}%` }}>
          <Stars />
        </span>
      </span>
      <span className="tabular-nums">{percent}%</span>
    </span>
  );
}

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`flex w-max ${className}`}>
      {Array.from({ length: STAR_COUNT }, (_, i) => (
        <span key={i} className="gm-icon gm-icon-star size-4 sm:size-5" />
      ))}
    </span>
  );
}
