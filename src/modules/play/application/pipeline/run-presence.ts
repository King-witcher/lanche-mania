import { findResident } from "@/modules/catalog";
import { sql } from "@/shared/db";
import { createPlayContext, type PlayWork } from "./context";
import { failure } from "./failure";
import { listPeople } from "../neighbors/list-people";
import type { PresenceResult } from "../contracts/presence";

export type PresenceInput = { playerId: string; hostId: string; now: Date };

/**
 * Who is at a café, after the player's own news, if any. Much lighter than
 * `runPlayerAction` because it is asked every second: nothing is simulated or
 * locked, and without a transaction, since every step may be repeated or stop halfway without harm.
 */
export async function runPresence({ playerId, hostId, now }: PresenceInput, news?: PlayWork): Promise<PresenceResult> {
  const ctx = createPlayContext(sql, playerId, now);
  try {
    await news?.(ctx);
    // After the news: a walk that has just started is already in the answer.
    const [people, hostVisit] = await Promise.all([
      listPeople(ctx, hostId),
      hostId === playerId || findResident(hostId) ? null : ctx.social.getVisit({ visitorId: hostId, now }),
    ]);
    const isHostOut = hostVisit !== null && hostVisit.hostId !== hostId;
    return { ok: true, presence: { serverNow: now.getTime(), isHostOut, people } };
  } catch (error) {
    return failure(error, "in the presence endpoint");
  }
}

export async function leaveCafe({ playerId, hostId, now }: PresenceInput): Promise<void> {
  await createPlayContext(sql, playerId, now).social.endVisit({ visitorId: playerId, hostId, now });
}
