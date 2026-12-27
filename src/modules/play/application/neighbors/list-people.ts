import type { PlayContext } from "../pipeline/context";
import type { PersonView } from "../contracts/presence";

/** Everybody walking around a café right now, its owner included, with their names and avatars. */
export async function listPeople(ctx: PlayContext, hostId: string): Promise<PersonView[]> {
  const visits = await ctx.social.listVisits({ hostId, now: ctx.now });
  if (visits.length === 0) return [];
  const users = new Map((await ctx.identity.listUsersByIds(visits.map(({ visitorId }) => visitorId))).map((user) => [user.id, user]));
  return visits.flatMap(({ visitorId, path, startedAt, meal, words }) => {
    const user = users.get(visitorId);
    return user ? [{ id: user.id, name: user.displayName, avatarKey: user.avatarKey, isHost: user.id === hostId, path, startedAt, meal, words }] : [];
  });
}
