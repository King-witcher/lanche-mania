import "server-only";
import type { Db } from "@/shared/db";
import { ensureBotUser, type EnsureBotUserInput } from "./application/ensure-bot-user";
import { findUserByUsername } from "./application/find-user-by-username";
import { listUsers } from "./application/list-users";
import { loginWithPassword, type LoginWithPasswordInput } from "./application/login-with-password";
import { logout, type LogoutInput } from "./application/logout";
import type { IdentityDeps } from "./application/ports";
import {
  registerWithPassword,
  type RegisterWithPasswordInput,
} from "./application/register-with-password";
import { resolveSession, type ResolveSessionInput } from "./application/resolve-session";
import { updateProfile, type UpdateProfileInput } from "./application/update-profile";
import { CryptoSessionTokens } from "./infrastructure/crypto-session-tokens";
import { ScryptPasswordHasher } from "./infrastructure/scrypt-password-hasher";
import { SqlPasswordCredentialRepository } from "./infrastructure/sql-password-credential-repository";
import { SqlSessionRepository } from "./infrastructure/sql-session-repository";
import { SqlUserRepository } from "./infrastructure/sql-user-repository";

// Stateless, so one instance is shared; it also caches the dummy hash.
const hasher = new ScryptPasswordHasher();
const tokens = new CryptoSessionTokens();

/** Wires the identity use cases to a pool or an open transaction. */
export function identity(db: Db) {
  const deps: IdentityDeps = {
    users: new SqlUserRepository(db),
    credentials: new SqlPasswordCredentialRepository(db),
    sessions: new SqlSessionRepository(db),
    hasher,
    tokens,
  };
  return {
    registerWithPassword: (input: RegisterWithPasswordInput) => registerWithPassword(deps, input),
    loginWithPassword: (input: LoginWithPasswordInput) => loginWithPassword(deps, input),
    logout: (input: LogoutInput) => logout(deps, input),
    resolveSession: (input: ResolveSessionInput) => resolveSession(deps, input),
    findUserById: (id: string) => deps.users.findById(id),
    findUserByUsername: (username: string) => findUserByUsername(deps, username),
    listUsers: () => listUsers(deps),
    listUsersByIds: (ids: readonly string[]) => deps.users.listByIds(ids),
    updateProfile: (input: UpdateProfileInput) => updateProfile(deps, input),
    ensureBotUser: (input: EnsureBotUserInput) => ensureBotUser(deps, input),
  };
}

export type IdentityApi = ReturnType<typeof identity>;
