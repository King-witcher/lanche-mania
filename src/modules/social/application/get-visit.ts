import { isPresent } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import { toVisitView, type VisitView } from "./views";

export type VisitInput = { visitorId: string; hostId: string; now: Date };

/** The visitor's ongoing visit to this host; null when they are not there (any more). */
export async function getVisit({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId, now }: VisitInput): Promise<VisitView | null> {
  const visit = await visits.find(visitorId);
  return visit && visit.hostId === hostId && isPresent(visit.seenAt, now) ? toVisitView(visit) : null;
}
