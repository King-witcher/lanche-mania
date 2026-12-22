/** Durations are always expressed in milliseconds. */
export const SECOND = 1_000;
export const MINUTE = 60 * SECOND;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

export function addMs(date: Date, ms: number): Date {
  return new Date(date.getTime() + ms);
}

export function msBetween(from: Date, to: Date): number {
  return to.getTime() - from.getTime();
}

/**
 * Time is never read inside domain or application code.
 * The delivery layer reads the clock once per request and passes `now`
 * down, so every rule in a request sees the same instant and tests stay
 * deterministic.
 */
export function systemNow(): Date {
  return new Date();
}
