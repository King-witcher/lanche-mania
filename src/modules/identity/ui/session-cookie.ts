import "server-only";
import { cookies } from "next/headers";
import { msBetween } from "@/shared/kernel";

// Also hardcoded in src/proxy.ts, which must not pull this module's server code.
export const SESSION_COOKIE = "lm_session";

export async function readSessionToken(): Promise<string | null> {
  return (await cookies()).get(SESSION_COOKIE)?.value ?? null;
}

/** Only callable from server actions / route handlers (headers not yet sent). */
export async function writeSessionCookie(token: string, expiresAt: Date, now: Date): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.COOKIE_SECURE === "true",
    maxAge: Math.floor(msBetween(now, expiresAt) / 1000),
  });
}

export async function clearSessionCookie(): Promise<void> {
  (await cookies()).delete(SESSION_COOKIE);
}
