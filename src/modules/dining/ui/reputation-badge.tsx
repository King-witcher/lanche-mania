"use client";

import { hasHighRating, MAX_STARS, reputationStars } from "../domain/reputation";
import { formatStars } from "./format-stars";

type ReputationBadgeProps = {
  /** 0..100 */
  reputation: number;
};

export function ReputationBadge({ reputation }: ReputationBadgeProps) {
  const stars = formatStars(reputation);

  return (
    <span
      className={`gm-chip h-9 pr-2 pl-1 text-base sm:h-10 sm:px-3 sm:text-base ${hasHighRating(reputation) ? "gm-chip-gold" : ""}`}
      role="img"
      aria-label={`Nota da casa: ${stars} de ${MAX_STARS} estrelas`}
    >
      {/* Phones have room for a single star. */}
      <span aria-hidden className="gm-icon gm-icon-star size-6 sm:hidden" />
      <span aria-hidden className="relative hidden sm:flex">
        <Stars className="opacity-60 grayscale" />
        {/* Same row on top, cut at the rating. */}
        <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${(reputationStars(reputation) / MAX_STARS) * 100}%` }}>
          <Stars />
        </span>
      </span>
      <span className="tabular-nums">{stars}</span>
    </span>
  );
}

function Stars({ className = "" }: { className?: string }) {
  return (
    <span className={`flex w-max ${className}`}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the stars are all alike and never move
        <span key={i} className="gm-icon gm-icon-star size-5" />
      ))}
    </span>
  );
}
