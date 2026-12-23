import { sql } from "@/shared/db";
import { createPlayContext, type PlayWork } from "./context";
import { failure } from "./failure";
import { listPeople } from "./neighbors/list-people";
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
    const [{ isOpen }, people] = await Promise.all([ctx.dining.getOpening(hostId), listPeople(ctx, hostId)]);
    return { ok: true, presence: { serverNow: now.getTime(), isOpen, people } };
  } catch (error) {
    return failure(error, "in the presence endpoint");
  }
}

export async function leaveNeighbor({ playerId, hostId, now }: PresenceInput): Promise<void> {
  await createPlayContext(sql, playerId, now).social.endVisit({ visitorId: playerId, hostId, now });
}
