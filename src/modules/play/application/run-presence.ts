import { sql } from "@/shared/db";
import { createPlayContext, type PlayWork } from "./context";
import { failure } from "./failure";
import { listPeople } from "./neighbors/list-people";
import { PRESENCE_FOR_OPEN_TABS } from "./open-tabs";
import type { PresenceResult } from "./presence";

export type PresenceInput = { playerId: string; hostId: string; now: Date };

/**
 * Who is at a café, after the player's own news, if any. Much lighter than
 * `runPlayerAction` because it is asked every second: nothing is simulated or
 * locked, and without a transaction, since at most one row is written.
 */
export async function runPresence({ playerId, hostId, now }: PresenceInput, news?: PlayWork): Promise<PresenceResult> {
  const ctx = createPlayContext(sql, playerId, now);
  try {
    await news?.(ctx);
    const people = await listPeople(ctx, hostId);
    const isHostHere = hostId === playerId || people.some(({ isHost }) => isHost);
    // Nobody is in two places at once.
    const isHostOut = !isHostHere && (await ctx.social.getVisit({ visitorId: hostId, now })) !== null;
    return { ok: true, presence: { ...PRESENCE_FOR_OPEN_TABS, serverNow: now.getTime(), isHostOut, people } };
  } catch (error) {
    return failure(error, "in the presence endpoint");
  }
}

export async function leaveCafe({ playerId, hostId, now }: PresenceInput): Promise<void> {
  await createPlayContext(sql, playerId, now).social.endVisit({ visitorId: playerId, hostId, now });
}
