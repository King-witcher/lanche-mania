import "server-only";

export { identity, type IdentityApi } from "./composition";
export { getCurrentUser, requireUser } from "./current-user";
export type { CurrentUser } from "./domain/user";
export type { AuthResult, RegisterWithPasswordInput } from "./application/register-with-password";
export type { LoginWithPasswordInput } from "./application/login-with-password";
export type { ResolvedSession } from "./application/resolve-session";
export type { ExternalProfile, OAuthProvider } from "./application/ports";
