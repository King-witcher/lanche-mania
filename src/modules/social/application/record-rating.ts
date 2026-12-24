import { ensure } from "@/shared/kernel";
import { SocialError } from "../domain/errors";
import { ratingTimes } from "../domain/neighbor-action";
import { assertNeighbors, favorsSince, ratingAllowance } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordRatingInput = { visitorId: string; hostId: string; now: Date };

/**
 * Checks the per-host limit and logs the five stars. What they are worth is
 * the hall's business. Caller holds the visitor's café lock.
 */
export async function recordRating({ actions }: Pick<SocialDeps, "actions">, { visitorId, hostId, now }: RecordRatingInput): Promise<void> {
  assertNeighbors(visitorId, hostId);
  const favors = await actions.listFavorsSince(visitorId, hostId, favorsSince(now));
  const ratings = ratingAllowance(ratingTimes(favors), now);
  ensure(ratings.left > 0, SocialError.ratingLimit, { refillAt: ratings.refillAt?.getTime() });
  await actions.insert({ visitorId, hostId, kind: "rating", recipeKey: null, servings: 0, coins: 0, hostXp: 0, messSlot: null, createdAt: now });
}
