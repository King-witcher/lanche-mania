import { STAR_VISIT } from "@/modules/catalog";
import type { PlayContext } from "./context";
import { payReward } from "./pay-reward";
import type { SyncSummary } from "./snapshot";

/**
 * The visit earned by staying open with 5 stars (GDD §6): the visitor is one of
 * the customers of this sync, and leaves a Diamond. Only for the player's own
 * actions, never in a neighbor's visit: they should be there to see it.
 */
export async function welcomeStarVisitor(ctx: PlayContext, sync: SyncSummary): Promise<SyncSummary> {
  const { playerId, now } = ctx;
  if (sync.customersServed === 0 || !(await ctx.dining.receiveStarVisit({ playerId, now }))) return sync;
  const { characterKey, premium } = STAR_VISIT;
  await payReward(ctx, { coins: 0, premium }, "star_visit", characterKey);
  ctx.notices.push(`A Aurora veio ver suas 5 estrelas e vai deixar ${premium === 1 ? "1 Diamante" : `${premium} Diamantes`}!`);
  return { ...sync, starVisitor: { characterKey, premium } };
}
