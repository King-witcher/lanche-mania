import type { SocialDeps } from "./ports";

export type EndVisitInput = { visitorId: string; hostId: string };

/** Does nothing when the visitor is already somewhere else. */
export async function endVisit({ visits }: Pick<SocialDeps, "visits">, { visitorId, hostId }: EndVisitInput): Promise<void> {
  await visits.remove(visitorId, hostId);
}
