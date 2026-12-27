import { isSessionExpired, sessionExpiresAt, shouldRenewSession } from "../domain/session-lifetime";
import type { IdentityDeps, OpenSession } from "./ports";

export type ResolveSessionInput = { token: string; now: Date };

export type ResolvedSession = OpenSession;

/** Token → user, or null when unknown/expired. Extends the expiry when it runs low. */
export async function resolveSession(
  { sessions, tokens }: Pick<IdentityDeps, "sessions" | "tokens">,
  { token, now }: ResolveSessionInput,
): Promise<ResolvedSession | null> {
  const id = tokens.hash(token);
  const session = await sessions.findWithUser(id);
  if (!session) return null;

  if (isSessionExpired(session.expiresAt, now)) {
    await sessions.delete(id);
    return null;
  }

  if (!shouldRenewSession(session.expiresAt, now)) return session;
  const expiresAt = sessionExpiresAt(now);
  await sessions.touch(id, expiresAt, now);
  return { ...session, expiresAt };
}
