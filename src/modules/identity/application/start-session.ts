import { sessionExpiresAt } from "../domain/session-lifetime";
import type { IdentityDeps } from "./ports";

export type IssuedSession = { token: string; expiresAt: Date };

/** Shared by every login path: password today, OAuth later. */
export async function startSession(
  { sessions, tokens }: Pick<IdentityDeps, "sessions" | "tokens">,
  userId: string,
  now: Date,
): Promise<IssuedSession> {
  const token = tokens.generate();
  const expiresAt = sessionExpiresAt(now);
  await sessions.insert({ id: tokens.hash(token), userId, expiresAt }, now);
  return { token, expiresAt };
}
