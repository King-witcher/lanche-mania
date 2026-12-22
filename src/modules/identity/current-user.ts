import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { sql } from "@/shared/db";
import { systemNow } from "@/shared/kernel";
import { identity } from "./composition";
import type { CurrentUser } from "./domain/user";
import { readSessionToken } from "./ui/session-cookie";

/**
 * Reads the session cookie and validates it against the database (once per
 * request thanks to `cache`). Reads cookies(), so under cacheComponents call
 * it from a component inside <Suspense> (or a route with loading.tsx).
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  const token = await readSessionToken();
  if (!token) return null;
  const session = await identity(sql).resolveSession({ token, now: systemNow() });
  return session?.user ?? null;
});

/** Like getCurrentUser, but sends visitors without a valid session to /login. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
