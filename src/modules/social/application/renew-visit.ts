import { RENEW_AFTER_MS } from "../domain/stroll";
import type { VisitInput } from "./get-visit";
import type { SocialDeps } from "./ports";

/** Still there. News come every second; only one in a few is worth writing. */
export async function renewVisit({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId, now }: VisitInput): Promise<void> {
  await visits.renew(visitorId, hostId, now, new Date(now.getTime() - RENEW_AFTER_MS));
}
