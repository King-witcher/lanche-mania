import type { PlayContext } from "../../pipeline/context";

export type UpdateProfileArgs = { displayName: string; cafeName: string; avatarKey: string };

/** The player's name and avatar, and the name of their café (GDD §10). Free, any time. */
export async function updateProfile(ctx: PlayContext, { displayName, cafeName, avatarKey }: UpdateProfileArgs): Promise<void> {
  const { playerId, now } = ctx;
  await ctx.identity.updateProfile({ userId: playerId, displayName, avatarKey });
  await ctx.cafe.rename({ playerId, name: cafeName, now });
}
