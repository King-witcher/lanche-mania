/**
 * Rating of the café: kept as 0..100, shown to the player as 1..5 stars. It
 * says how much there is to choose from (docs/GDD.md §6): how many different
 * dishes are on the counters.
 */
import { dishesForStars, HIGH_RATING_STARS, STAR_STEPS } from "@/modules/catalog";
import { HOUR, MINUTE } from "@/shared/kernel";

export const MIN_REPUTATION = 0;
export const MAX_REPUTATION = 100;

const MIN_STARS = 1;
export const MAX_STARS = 5;
const REPUTATION_PER_STAR = (MAX_REPUTATION - MIN_REPUTATION) / (MAX_STARS - MIN_STARS);
const REPUTATION_PER_TENTH = REPUTATION_PER_STAR / 10;

/** Between two steps, the way walked so far. */
function alongSteps(value: number, from: "dishes" | "stars", to: "stars" | "bonus"): number {
  const next = STAR_STEPS.findIndex((step) => step[from] > value);
  if (next === 0) return STAR_STEPS[0][to];
  if (next === -1) return STAR_STEPS[STAR_STEPS.length - 1][to];
  const [a, b] = [STAR_STEPS[next - 1], STAR_STEPS[next]];
  return a[to] + ((value - a[from]) / (b[from] - a[from])) * (b[to] - a[to]);
}

/** How much more popular a rating makes the café, from what the player sees of it. */
export const starBonus = (reputation: number): number => alongSteps(reputationStars(reputation), "stars", "bonus");

/**
 * The rating is the average of about these many hours serving, in time and not
 * in customers: by customers, a big hall would forget a whole day of good menu
 * in the minutes it takes to sell the last dish. It falls more slowly than it
 * rises: whoever comes in once a day is known for what they usually serve, and
 * not for what is left at the end of the night.
 */
const RISING_MINUTES = (6 * HOUR) / MINUTE;
const FALLING_MINUTES = (24 * HOUR) / MINUTE;
/** An average only gets closer and closer to its goal; moving at least this much each hour, it gets there. */
const MIN_STARS_PER_HOUR = 0.05;
const MIN_STEP = (MIN_STARS_PER_HOUR * REPUTATION_PER_STAR * MINUTE) / HOUR;

/** 1..5 in tenths, cut and never rounded up: 4.999 is still 4.9. Every rule and every screen uses this number, so each tenth is a step the player can feel. */
export function reputationStars(reputation: number): number {
  const tenths = Math.floor((clampReputation(reputation) - MIN_REPUTATION) / REPUTATION_PER_TENTH);
  return (MIN_STARS * 10 + tenths) / 10;
}

export function clampReputation(reputation: number): number {
  return Math.min(MAX_REPUTATION, Math.max(MIN_REPUTATION, reputation));
}

/** The café is well spoken of, as the player sees it. */
export const hasHighRating = (reputation: number): boolean => reputationStars(reputation) >= HIGH_RATING_STARS;

// Whole tenths, or a goal like 4.1 would settle a hair below it and show as 4.0. The sum brings back what floats lose: 4.5 × 10 is 45.
const menuTenths = (dishes: number): number => Math.floor(alongSteps(dishes, "dishes", "stars") * 10 + 1e-6);

/** The stars customers give to a café with this many different dishes on the counters. */
export const menuStars = (dishes: number): number => menuTenths(dishes) / 10;

/** The rating a café gets to by always serving that many. */
export const menuReputation = (dishes: number): number => (menuTenths(dishes) - MIN_STARS * 10) * REPUTATION_PER_TENTH;

/** The rating after a minute serving a menu with this many different dishes. With nothing to serve nobody rates, and it stays as it was. */
export function afterServingMinute(reputation: number, dishes: number): number {
  const goal = menuReputation(dishes);
  const gap = goal - reputation;
  const step = Math.max(Math.abs(gap) / (gap > 0 ? RISING_MINUTES : FALLING_MINUTES), MIN_STEP);
  return Math.abs(gap) <= step ? goal : reputation + Math.sign(gap) * step;
}

/** A neighbor's five stars count as these many minutes serving the best menu there is. */
export function afterNeighborRating(reputation: number, worthMinutes: number): number {
  let rating = reputation;
  for (let i = 0; i < worthMinutes; i++) rating = afterServingMinute(rating, dishesForStars(MAX_STARS));
  return rating;
}
