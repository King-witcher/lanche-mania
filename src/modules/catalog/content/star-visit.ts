import { DAY } from "@/shared/kernel";

/**
 * From this many stars on people speak well of the café (GDD §6): the rating
 * turns gold on the screen, its mission is done and the visitor may come.
 * Within reach of who comes in once a day and cooks what they like.
 */
export const HIGH_RATING_STARS = 4;

/**
 * Who comes to eat at a café that keeps a high rating, and what they leave
 * (GDD §6). The interval is a ceiling: with few seats the food lasts so long
 * that the stretch comes almost for free (docs/decisions/salao.md, 2026-12-23).
 */
export const STAR_VISIT = {
  characterKey: "aurora",
  /** Serving with a high rating for this long, without dropping below it. The time with no food does not count, and does not start it over. */
  streakMinutes: 6 * 60,
  /** One visit at most in this long. */
  everyMs: 3 * DAY,
  premium: 1,
} as const;
