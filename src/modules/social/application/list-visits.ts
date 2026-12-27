import { mealsSince, presentSince } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import { type GuestView, toGuestView } from "./views";

export type ListVisitsInput = { hostId: string; now: Date };

/** Everybody at this host's café right now, and what they are eating. */
export async function listVisits({ visits }: Pick<SocialDeps, "visits">, { hostId, now }: ListVisitsInput): Promise<GuestView[]> {
  return (await visits.listByHost(hostId, presentSince(now), mealsSince(now))).map(toGuestView);
}
