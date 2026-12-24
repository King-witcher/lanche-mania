import { isStillHeard } from "../domain/speech";
import { mealsSince, presentSince } from "../domain/stroll";
import type { SocialDeps } from "./ports";
import { type GuestView, toGuestView } from "./views";

export type ListVisitsInput = { hostId: string; now: Date };

/** Everybody at this host's café right now, what they are eating and what they just said. */
export async function listVisits({ visits }: Pick<SocialDeps, "visits">, { hostId, now }: ListVisitsInput): Promise<GuestView[]> {
  const guests = await visits.listByHost(hostId, presentSince(now), mealsSince(now));
  return guests.map(({ words, ...guest }) => toGuestView({ ...guest, words: words && isStillHeard(words.saidAt, now) ? words : null }));
}
