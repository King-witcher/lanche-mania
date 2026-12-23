import type { VisitInput } from "./start-stroll";
import type { SocialDeps } from "./ports";

/** Does nothing when the visitor is already somewhere else, or came back. */
export async function endVisit({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId, now }: VisitInput): Promise<void> {
  await visits.end(visitorId, hostId, now);
}
