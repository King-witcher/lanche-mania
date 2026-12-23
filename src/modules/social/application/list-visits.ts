import { presentSince } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import { toVisitView, type VisitView } from "./views";

export type ListVisitsInput = { hostId: string; now: Date };

/** Everybody at this host's café right now. */
export async function listVisits({ visits }: Pick<SocialDeps, "visits">, { hostId, now }: ListVisitsInput): Promise<VisitView[]> {
  return (await visits.listByHost(hostId, presentSince(now))).map(toVisitView);
}
