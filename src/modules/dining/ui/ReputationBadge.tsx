"use client";

import { clampReputation, MAX_REPUTATION } from "../domain/rules";

const STAR_COUNT = 5;

type ReputationBadgeProps = {
  /** 0..100 */
  reputation: number;
};

export function ReputationBadge({ reputation }: ReputationBadgeProps) {
  const percent = Math.round(clampReputation(reputation));
  const filledStars = Math.round((percent / MAX_REPUTATION) * STAR_COUNT);

  return (
    <div
      className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-900 shadow-sm ring-1 ring-amber-200"
      title="Reputação da lanchonete"
      aria-label={`Reputação: ${percent}%`}
    >
      <span aria-hidden className="tracking-tight">
        {Array.from({ length: STAR_COUNT }, (_, i) => (
          <span key={i} className={i < filledStars ? "text-amber-500" : "text-amber-200"}>
            ★
          </span>
        ))}
      </span>
      <span className="tabular-nums">{percent}%</span>
    </div>
  );
}
