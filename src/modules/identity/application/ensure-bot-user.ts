import { normalizeDisplayName } from "../domain/display-name";
import type { CurrentUser } from "../domain/user";
import { normalizeUsername } from "../domain/username";
import type { IdentityDeps } from "./ports";

export type EnsureBotUserInput = { username: string; displayName: string };

/**
 * The account of a player run by the server, created the first time. It has no
 * password, so nobody can log in as it. Throws `identity.username_taken` when
 * a person already has the name: the bot must never play someone's café.
 */
export async function ensureBotUser(
  { users }: Pick<IdentityDeps, "users">,
  input: EnsureBotUserInput,
): Promise<CurrentUser> {
  const username = normalizeUsername(input.username);
  const existing = await users.findBotByUsername(username);
  return existing ?? users.insertBot({ username, displayName: normalizeDisplayName(input.displayName, username) });
}
