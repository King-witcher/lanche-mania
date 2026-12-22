import { isSessionExpired, sessionExpiresAt, shouldRenewSession } from "../domain/session-lifetime";
import type { CurrentUser } from "../domain/user";
import type { IdentityDeps } from "./ports";

export type ResolveSessionInput = { token: string; now: Date };

export type ResolvedSession = { user: CurrentUser; expiresAt: Date };

/** Token → user, or null when unknown/expired. Extends the expiry when it runs low. */
export async function resolveSession(
  { users, sessions, tokens }: Pick<IdentityDeps, "users" | "sessions" | "tokens">,
  { token, now }: ResolveSessionInput,
): Promise<ResolvedSession | null> {
  const session = await sessions.findById(tokens.hash(token));
  if (!session) return null;

  if (isSessionExpired(session.expiresAt, now)) {
    await sessions.delete(session.id);
    return null;
  }

  const user = await users.findById(session.userId);
  if (!user) return null;

  let expiresAt = session.expiresAt;
  if (shouldRenewSession(expiresAt, now)) {
    expiresAt = sessionExpiresAt(now);
    await sessions.touch(session.id, expiresAt, now);
  }
  return { user, expiresAt };
}
