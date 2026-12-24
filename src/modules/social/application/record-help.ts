import { helpTimes } from "../domain/neighbor-action";
import { assertNeighbors, helpAllowance, planHelp, windowStart } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordHelpInput = {
  visitorId: string;
  hostId: string;
  visitorLevel: number;
  now: Date;
};

/**
 * Checks the per-host help limit, logs the cleaned stove and returns the helper's
 * reward (paid by `play`). Caller holds the visitor's café lock.
 */
export async function recordHelp(
  { actions }: SocialDeps,
  { visitorId, hostId, visitorLevel, now }: RecordHelpInput,
): Promise<{ coins: number; xp: number }> {
  assertNeighbors(visitorId, hostId);
  const favors = await actions.listFavorsSince(visitorId, hostId, windowStart(now));
  const helps = helpAllowance(helpTimes(favors), now);
  const reward = planHelp(visitorLevel, helps);
  await actions.insert({
    visitorId,
    hostId,
    kind: "help_clean",
    recipeKey: null,
    servings: 0,
    coins: 0,
    hostXp: 0,
    createdAt: now,
  });
  return reward;
}
