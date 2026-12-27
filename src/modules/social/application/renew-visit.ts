import { isWorthRenewing } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import type { VisitView } from "./views";

export type RenewVisitInput = { visit: VisitView; isAway: boolean; hasJustLeft?: boolean; now: Date };

/** Still there, awake or away. */
export async function renewVisit({ visits }: Pick<SocialDeps, "visits">, { visit, isAway, hasJustLeft, now }: RenewVisitInput): Promise<void> {
  if (isWorthRenewing(visit, isAway, now.getTime(), hasJustLeft)) await visits.renew(visit.visitorId, visit.hostId, now, isAway);
}
