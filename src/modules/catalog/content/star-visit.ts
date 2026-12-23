import { DAY } from "@/shared/kernel";

/**
 * Who comes to eat at a café that stays open with 5 stars, and what they leave
 * (GDD §6). The interval is a ceiling: in a hall with few seats the food lasts
 * so long that the stretch comes almost for free
 * (docs/decisions/salao.md, 2026-12-23).
 */
export const STAR_VISIT = {
  characterKey: "aurora",
  /** Open with 5 stars for this long, without a break. */
  streakMinutes: 6 * 60,
  /** One visit at most in this long. */
  everyMs: 3 * DAY,
  premium: 1,
} as const;
