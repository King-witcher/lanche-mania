import type { Tile } from "../domain/stroll";
import type { SocialDeps } from "./ports";

export type VisitInput = { visitorId: string; hostId: string; now: Date };
export type StartStrollInput = VisitInput & { path: readonly Tile[] };

/**
 * Starts a walk at the host's café, which may be their own. The first one is the
 * arrival, and ends a visit somewhere else. Needs no café lock: it touches nobody's game.
 */
export async function startStroll({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId, path, now }: StartStrollInput): Promise<void> {
  await visits.save({ visitorId, hostId, path, startedAt: now, seenAt: now, isAway: false });
}
