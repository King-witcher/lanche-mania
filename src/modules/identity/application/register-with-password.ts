import { DomainError } from "@/shared/kernel";
import { normalizeDisplayName } from "../domain/display-name";
import { ensureAcceptablePassword } from "../domain/password-policy";
import type { CurrentUser } from "../domain/user";
import { normalizeUsername } from "../domain/username";
import type { IdentityDeps } from "./ports";
import { startSession, type IssuedSession } from "./start-session";

export type RegisterWithPasswordInput = {
  username: string;
  displayName?: string;
  password: string;
  now: Date;
};

export type AuthResult = { user: CurrentUser; session: IssuedSession };

/** Creates the account and logs it in. Run inside a transaction. */
export async function registerWithPassword(
  deps: IdentityDeps,
  input: RegisterWithPasswordInput,
): Promise<AuthResult> {
  const username = normalizeUsername(input.username);
  const displayName = normalizeDisplayName(input.displayName, username);
  ensureAcceptablePassword(input.password);

  if (await deps.users.findByUsername(username)) {
    throw new DomainError("identity.username_taken");
  }

  const user = await deps.users.insert({ username, displayName });
  await deps.credentials.save(user.id, await deps.hasher.hash(input.password), input.now);
  const session = await startSession(deps, user.id, input.now);
  return { user, session };
}
