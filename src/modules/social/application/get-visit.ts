import { isPresent } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import { toVisitView, type VisitView } from "./views";

export type GetVisitInput = { visitorId: string; now: Date };

/** The visitor's ongoing visit, at whichever host; null when they are nowhere (any more). */
export async function getVisit({ visits }: Pick<SocialDeps, "visits">, { visitorId, now }: GetVisitInput): Promise<VisitView | null> {
  const visit = await visits.find(visitorId);
  return visit && isPresent(visit.seenAt, now) ? toVisitView(visit) : null;
}
