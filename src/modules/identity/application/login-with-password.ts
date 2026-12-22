import { DomainError } from "@/shared/kernel";
import type { IdentityDeps } from "./ports";
import type { AuthResult } from "./register-with-password";
import { startSession } from "./start-session";

export type LoginWithPasswordInput = { username: string; password: string; now: Date };

/**
 * Every failure is the same "identity.invalid_credentials" and costs one hash
 * verification, so the response never reveals whether the username exists.
 */
export async function loginWithPassword(
  deps: IdentityDeps,
  input: LoginWithPasswordInput,
): Promise<AuthResult> {
  const user = await deps.users.findByUsername(input.username.trim().toLowerCase());
  const hash = user ? await deps.credentials.findHashByUserId(user.id) : null;
  const valid = await deps.hasher.verify(input.password, hash);

  if (!user || !valid) throw new DomainError("identity.invalid_credentials");

  const session = await startSession(deps, user.id, input.now);
  return { user, session };
}
