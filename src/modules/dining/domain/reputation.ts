/**
 * Reputation: kept as 0..100, shown to the player as 1..5 stars. It is a
 * moving average of the latest reviews (docs/GDD.md §6): whoever eats gives 5
 * stars, whoever finds no food gives 1.
 */
export const MIN_REPUTATION = 0;
export const MAX_REPUTATION = 100;

const MIN_STARS = 1;
export const MAX_STARS = 5;
const REPUTATION_PER_STAR = (MAX_REPUTATION - MIN_REPUTATION) / (MAX_STARS - MIN_STARS);
const REPUTATION_PER_TENTH = REPUTATION_PER_STAR / 10;

/**
 * How far one review pulls the average. The pull grows with the distance, so a
 * low reputation climbs fast (making up for the fewer customers it brings) and
 * a high one drops fast. Both pulls are equal at 3 stars.
 */
const REVIEW_WEIGHT = 1 / 250;

/**
 * The least a good review adds: what it adds at 4.9 stars. An average only gets
 * closer and closer to 5; without this the full 5 stars would never come.
 */
const MIN_GAIN = REPUTATION_PER_TENTH * REVIEW_WEIGHT;

/** What one stretch without food may take, however long it lasts: 2 stars. */
const MAX_LOSS_WITHOUT_FOOD = 2 * REPUTATION_PER_STAR;

/** At this many stars the reputation neither adds nor takes customers... */
const NEUTRAL_STARS = 4;
/** ...and each star above or below is worth 20% of them: ×0.4 at 1 star, ×1.2 at 5. */
const DEMAND_PER_STAR = 0.2;

export function clampReputation(reputation: number): number {
  return Math.min(MAX_REPUTATION, Math.max(MIN_REPUTATION, reputation));
}

/**
 * 1..5 in tenths, cut and never rounded up: 4.999 is still 4.9. Every rule and
 * every screen uses this number, so each tenth is a step the player can feel.
 */
export function reputationStars(reputation: number): number {
  const tenths = Math.floor((clampReputation(reputation) - MIN_REPUTATION) / REPUTATION_PER_TENTH);
  return (MIN_STARS * 10 + tenths) / 10;
}

/** The very top, as the player sees it: 5.0. */
export const hasFiveStars = (reputation: number): boolean => reputationStars(reputation) >= MAX_STARS;

/** 0.4..1.2: how much the reputation multiplies the demand. */
export function reputationFactor(reputation: number): number {
  return 1 + (reputationStars(reputation) - NEUTRAL_STARS) * DEMAND_PER_STAR;
}

export type ReputationState = {
  reputation: number;
  /** The lowest it may go while the food is out; null when the last customer ate. */
  floor: number | null;
};

/** Whoever eats ends the stretch without food, so the next one has its own limit. */
export function afterServed({ reputation }: ReputationState): ReputationState {
  const raised = Math.max(pull(reputation, MAX_REPUTATION), reputation + MIN_GAIN);
  return { reputation: clampReputation(raised), floor: null };
}

/**
 * A neighbor's five stars count as `worth` satisfied customers. Nobody ate, so
 * a stretch without food goes on with the limit it had.
 */
export function afterNeighborRating({ reputation, floor }: ReputationState, worth: number): ReputationState {
  let standing: ReputationState = { reputation, floor };
  for (let i = 0; i < worth; i++) standing = afterServed(standing);
  return { ...standing, floor };
}

export function afterMissed({ reputation, floor }: ReputationState): ReputationState {
  const lowest = floor ?? clampReputation(reputation - MAX_LOSS_WITHOUT_FOOD);
  return { reputation: Math.max(lowest, pull(reputation, MIN_REPUTATION)), floor: lowest };
}

/**
 * This stretch without food took all it may, so the café closes. In the stars
 * the player sees: an average only gets closer and closer to 1, never there.
 */
export function isAtFloor({ reputation, floor }: ReputationState): boolean {
  return floor !== null && reputationStars(reputation) <= reputationStars(floor);
}

function pull(reputation: number, review: number): number {
  return reputation + (review - reputation) * REVIEW_WEIGHT;
}
