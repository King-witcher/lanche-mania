import type { StarStep } from "../types";

/**
 * The way to 5 stars (GDD §6). Each step asks for more than the one before,
 * like the praise of a real place, and is worth more: about what cooking the
 * extra dishes costs, so that how far to go is a choice, and never the only
 * good one (docs/decisions/salao.md, 2026-12-25). A single dish is the least a
 * café with food ever gets.
 */
export const STAR_STEPS: readonly StarStep[] = [
  { stars: 3, dishes: 1, bonus: 0 },
  { stars: 3.5, dishes: 2, bonus: 0.05 },
  { stars: 4, dishes: 3, bonus: 0.12 },
  { stars: 4.5, dishes: 6, bonus: 0.25 },
  { stars: 5, dishes: 10, bonus: 0.5 },
];

/** How many different dishes it takes to get to this rating, and to stay there. */
export const dishesForStars = (stars: number): number => (STAR_STEPS.find((step) => step.stars >= stars) ?? STAR_STEPS[STAR_STEPS.length - 1]).dishes;
