import type { CurrentUser } from "../domain/user";

export type NewUser = { username: string; displayName: string };
export type Profile = Pick<CurrentUser, "displayName" | "avatarKey">;

export interface UserRepository {
  findById(id: string): Promise<CurrentUser | null>;
  findByUsername(username: string): Promise<CurrentUser | null>;
  /** Every account, ordered by display name. Home game: a handful of rows. */
  listAll(): Promise<CurrentUser[]>;
  listByIds(ids: readonly string[]): Promise<CurrentUser[]>;
  /** Throws DomainError("identity.username_taken") on a unique violation. */
  insert(user: NewUser): Promise<CurrentUser>;
  updateProfile(id: string, profile: Profile): Promise<void>;
}

export interface PasswordCredentialRepository {
  findHashByUserId(userId: string): Promise<string | null>;
  save(userId: string, passwordHash: string, now: Date): Promise<void>;
}

export type StoredSession = { id: string; userId: string; expiresAt: Date };

export type OpenSession = { user: CurrentUser; expiresAt: Date };

export interface SessionRepository {
  /** In one query: every request of the game starts here. */
  findWithUser(id: string): Promise<OpenSession | null>;
  insert(session: StoredSession, now: Date): Promise<void>;
  touch(id: string, expiresAt: Date, now: Date): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface PasswordHasher {
  hash(password: string): Promise<string>;
  /**
   * With `encodedHash = null` it still burns the same CPU against a dummy
   * hash and returns false, so "no such user" is as slow as "wrong password".
   */
  verify(password: string, encodedHash: string | null): Promise<boolean>;
}

/** Raw tokens live only in the cookie; the database sees `hash(token)`. */
export interface SessionTokens {
  generate(): string;
  hash(token: string): string;
}

export type IdentityDeps = {
  users: UserRepository;
  credentials: PasswordCredentialRepository;
  sessions: SessionRepository;
  hasher: PasswordHasher;
  tokens: SessionTokens;
};

// ---------------------------------------------------------------------------
// Future: external login providers (Discord, Google, custom OIDC).
//
// How one plugs in:
// 1. infrastructure/<provider>-oauth-provider.ts implements OAuthProvider
//    (client id/secret from env, scopes, token + profile endpoints).
// 2. A route handler `app/(auth)/oauth/[provider]/route.ts` stores a random
//    `state` in a short-lived cookie and redirects to authorizationUrl(state).
// 3. The callback route checks `state`, calls exchangeCode(code) and hands the
//    ExternalProfile to a `loginWithExternalAccount` use case: find by
//    (provider, providerAccountId) in ExternalAccountRepository; if missing,
//    create a user (username from the profile, made unique) and link it; then
//    start a session exactly like password login.
// ---------------------------------------------------------------------------

export type ExternalProfile = {
  provider: string;
  providerAccountId: string;
  username?: string;
  displayName?: string;
};

export interface OAuthProvider {
  /** Stable key persisted in identity.external_accounts.provider, e.g. "discord". */
  readonly id: string;
  authorizationUrl(state: string): string;
  exchangeCode(code: string): Promise<ExternalProfile>;
}

export interface ExternalAccountRepository {
  findUserId(provider: string, providerAccountId: string): Promise<string | null>;
  link(profile: ExternalProfile, userId: string, now: Date): Promise<void>;
}
