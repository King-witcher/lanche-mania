import type { HelpReward } from "@/modules/catalog";
import { helpTimes } from "../domain/neighbor-action";
import { assertNeighbors, favorsSince, helpAllowance, planHelp } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type RecordHelpInput = {
  visitorId: string;
  hostId: string;
  visitorLevel: number;
  /** The mess that was cleaned: logged by its slot, so nobody cleans it twice. */
  messSlot: number;
  now: Date;
};

/**
 * Checks the per-host help limit, logs the mess that was cleaned and returns the helper's
 * reward (paid by `play`). Caller holds the visitor's café lock and
 * the host's: it has just checked that the mess is still there.
 */
export async function recordHelp({ actions }: SocialDeps, { visitorId, hostId, visitorLevel, messSlot, now }: RecordHelpInput): Promise<HelpReward> {
  assertNeighbors(visitorId, hostId);
  const favors = await actions.listFavorsSince(visitorId, hostId, favorsSince(now));
  const reward = planHelp(visitorLevel, helpAllowance(helpTimes(favors), now));
  await actions.insert({
    visitorId,
    hostId,
    kind: "help_mess",
    recipeKey: null,
    servings: 0,
    coins: 0,
    hostXp: 0,
    messSlot,
    createdAt: now,
  });
  return reward;
}
