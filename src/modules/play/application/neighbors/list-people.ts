import type { PersonView } from "../contracts/presence";
import type { PlayContext } from "../pipeline/context";

/** Everybody walking around a café right now, its owner included, with their names, avatars and what they said. */
export async function listPeople(ctx: PlayContext, hostId: string): Promise<PersonView[]> {
  const { now } = ctx;
  const [visits, lines] = await Promise.all([
    ctx.social.listVisits({ hostId, now }),
    ctx.social.listSpokenLines({ hostId, forHost: hostId === ctx.playerId, now }),
  ]);
  if (visits.length === 0) return [];
  const users = new Map((await ctx.identity.listUsersByIds(visits.map(({ visitorId }) => visitorId))).map((user) => [user.id, user]));
  return visits.flatMap(({ visitorId, path, startedAt, meal, isAway }) => {
    const user = users.get(visitorId);
    if (!user) return [];
    const words = lines.flatMap(({ speakerId, ...line }) => (speakerId === visitorId ? [line] : []));
    return [{ id: user.id, name: user.displayName, avatarKey: user.avatarKey, isHost: user.id === hostId, path, startedAt, meal, words, isAway }];
  });
}
