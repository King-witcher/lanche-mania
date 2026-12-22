/**
 * Reputation: kept as 0..100, shown to the player as 1..5 stars. It is a
 * moving average of the latest reviews (docs/GDD.md §6): whoever eats gives 5
 * stars, whoever finds no food gives 1.
 */
export const MIN_REPUTATION = 0;
export const MAX_REPUTATION = 100;

const MIN_STARS = 1;
export const MAX_STARS = 5;
export const REPUTATION_PER_STAR = (MAX_REPUTATION - MIN_REPUTATION) / (MAX_STARS - MIN_STARS);

/**
 * How far one review pulls the average. The pull grows with the distance, so a
 * low reputation climbs fast (making up for the fewer customers it brings) and
 * a high one drops fast. Both pulls are equal at 3 stars.
 */
const REVIEW_WEIGHT = 1 / 250;

/** At this many stars the reputation neither adds nor takes customers... */
const NEUTRAL_STARS = 4;
/** ...and each star above or below is worth 20% of them: ×0.4 at 1 star, ×1.2 at 5. */
const DEMAND_PER_STAR = 0.2;

export function clampReputation(reputation: number): number {
  return Math.min(MAX_REPUTATION, Math.max(MIN_REPUTATION, reputation));
}

/** 1..5, not rounded. */
export function reputationStars(reputation: number): number {
  return MIN_STARS + (clampReputation(reputation) - MIN_REPUTATION) / REPUTATION_PER_STAR;
}

/** 0.4..1.2: how much the reputation multiplies the demand. */
export function reputationFactor(reputation: number): number {
  return 1 + (reputationStars(reputation) - NEUTRAL_STARS) * DEMAND_PER_STAR;
}

export function reputationAfterReview(reputation: number, review: "served" | "missed"): number {
  const target = review === "served" ? MAX_REPUTATION : MIN_REPUTATION;
  return reputation + (target - reputation) * REVIEW_WEIGHT;
}
