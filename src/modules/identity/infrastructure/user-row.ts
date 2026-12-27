import type { CurrentUser } from "../domain/user";
import { avatarOf } from "../domain/avatar";

export type UserRow = Omit<CurrentUser, "avatarKey"> & { avatarKey: string | null };

export const toUser = ({ avatarKey, ...user }: UserRow): CurrentUser => ({ ...user, avatarKey: avatarOf(avatarKey, user.id) });
