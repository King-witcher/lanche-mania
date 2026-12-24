import type { HelpReward } from "@/modules/catalog";
import { type HelpKind, helpTimes } from "../domain/neighbor-action";
import { assertNeighbors, favorsSince, helpAllowance, planHelp } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

/** A mess is logged by its slot, so nobody cleans it twice. */
export type HelpDone = { kind: Exclude<HelpKind, "help_mess"> } | { kind: "help_mess"; messSlot: number };

export type RecordHelpInput = {
  visitorId: string;
  hostId: string;
  visitorLevel: number;
  help: HelpDone;
  now: Date;
};

/**
 * Checks the per-host help limit, logs what was cleaned and returns the helper's
 * reward (paid by `play`). Caller holds the visitor's café lock and, for a mess,
 * the host's: it has just checked that the mess is still there.
 */
export async function recordHelp({ actions }: SocialDeps, { visitorId, hostId, visitorLevel, help, now }: RecordHelpInput): Promise<HelpReward> {
  assertNeighbors(visitorId, hostId);
  const favors = await actions.listFavorsSince(visitorId, hostId, favorsSince(now));
  const reward = planHelp(help.kind, visitorLevel, helpAllowance(helpTimes(favors), now));
  await actions.insert({
    visitorId,
    hostId,
    kind: help.kind,
    recipeKey: null,
    servings: 0,
    coins: 0,
    hostXp: 0,
    messSlot: help.kind === "help_mess" ? help.messSlot : null,
    createdAt: now,
  });
  return reward;
}
