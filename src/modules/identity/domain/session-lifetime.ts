import { DAY, addMs, msBetween } from "@/shared/kernel";

export const SESSION_LIFETIME_MS = 30 * DAY;
/** Sliding renewal kicks in only below this, so active players rarely cause writes. */
export const SESSION_RENEW_THRESHOLD_MS = 15 * DAY;

export function sessionExpiresAt(now: Date): Date {
  return addMs(now, SESSION_LIFETIME_MS);
}

export function isSessionExpired(expiresAt: Date, now: Date): boolean {
  return msBetween(now, expiresAt) <= 0;
}

export function shouldRenewSession(expiresAt: Date, now: Date): boolean {
  return msBetween(now, expiresAt) < SESSION_RENEW_THRESHOLD_MS;
}
