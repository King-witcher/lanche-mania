import type { CurrentUser } from "../domain/user";
import type { IdentityDeps } from "./ports";

/** Looks a player up by username (any case). Null when there is no such account. */
export async function findUserByUsername(
  { users }: Pick<IdentityDeps, "users">,
  username: string,
): Promise<CurrentUser | null> {
  // No validation: an invalid name simply matches nobody (the query ignores case).
  return users.findByUsername(username.trim());
}
