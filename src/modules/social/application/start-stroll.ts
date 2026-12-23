import { assertNeighbors } from "../domain/neighbor-limits";
import type { Tile } from "../domain/stroll";
import type { SocialDeps } from "./ports";

export type VisitInput = { visitorId: string; hostId: string; now: Date };
export type StartStrollInput = VisitInput & { path: readonly Tile[] };

/**
 * Starts a walk at the host's café. The first one is the arrival, and ends a
 * visit somewhere else. Needs no café lock: it touches nobody's game.
 */
export async function startStroll({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId, path, now }: StartStrollInput): Promise<void> {
  assertNeighbors(visitorId, hostId);
  await visits.save({ visitorId, hostId, path, startedAt: now, seenAt: now });
}
