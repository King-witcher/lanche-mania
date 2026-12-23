import { DomainError } from "@/shared/kernel";
import { ensureAvatar } from "../domain/avatar";
import { normalizeDisplayName } from "../domain/display-name";
import type { IdentityDeps } from "./ports";

export type UpdateProfileInput = { userId: string; displayName: string; avatarKey: string };

/** Changes how the player is seen by others. The username, used to log in and in links, stays. */
export async function updateProfile({ users }: Pick<IdentityDeps, "users">, input: UpdateProfileInput): Promise<void> {
  const { userId, displayName, avatarKey } = input;
  const user = await users.findById(userId);
  if (!user) throw new DomainError("identity.user_not_found", undefined, { userId });
  await users.updateProfile(userId, {
    displayName: normalizeDisplayName(displayName, user.username),
    avatarKey: ensureAvatar(avatarKey),
  });
}
