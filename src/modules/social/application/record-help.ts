import type { HelpKind } from "../domain/neighbor-action";
import { assertNeighbors, helpAllowance, planHelp, windowStart } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordHelpInput = {
  visitorId: string;
  hostId: string;
  visitorLevel: number;
  kind: HelpKind;
  now: Date;
};

/**
 * Checks the per-host help limit, logs the help and returns the helper's
 * reward (paid by `play`). Caller holds the visitor's café lock.
 */
export async function recordHelp(
  { actions }: SocialDeps,
  { visitorId, hostId, visitorLevel, kind, now }: RecordHelpInput,
): Promise<{ coins: number; xp: number }> {
  assertNeighbors(visitorId, hostId);
  const helps = helpAllowance(await actions.listHelpsSince(visitorId, hostId, windowStart(now)), now);
  const reward = planHelp(visitorLevel, helps);
  await actions.insert({ visitorId, hostId, kind, recipeKey: null, servings: 0, coins: 0, hostXp: 0, createdAt: now });
  return reward;
}
