import { RENEW_AFTER_MS } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import type { VisitView } from "./views";

export type RenewVisitInput = { visit: VisitView; now: Date };

/** Still there. News come every second; only one in a few is worth writing. */
export async function renewVisit({ visits }: Pick<SocialDeps, "visits">, { visit, now }: RenewVisitInput): Promise<void> {
  if (now.getTime() - visit.seenAt < RENEW_AFTER_MS) return;
  await visits.renew(visit.visitorId, visit.hostId, now);
}
