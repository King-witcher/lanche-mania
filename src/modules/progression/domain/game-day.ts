import { DAY, HOUR } from "@/shared/kernel";

/** Brasília time has no daylight saving. */
const UTC_OFFSET_MS = -3 * HOUR;
/** The day turns at 4 am, so playing past midnight still counts as the same day. */
const DAY_TURNS_AT_MS = 4 * HOUR;

/** Number of the player's day: the same for the whole day, one more on the next. */
export function gameDay(date: Date): number {
  return Math.floor((date.getTime() + UTC_OFFSET_MS - DAY_TURNS_AT_MS) / DAY);
}

/** When the day `days` after this one begins: 1 is the coming 4 am. */
export function startOfDayIn(days: number, now: Date): Date {
  return new Date((gameDay(now) + days) * DAY - UTC_OFFSET_MS + DAY_TURNS_AT_MS);
}
