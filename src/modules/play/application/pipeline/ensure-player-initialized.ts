import { STARTING_STATE } from "@/modules/catalog";
import type { PlayContext } from "./context";
import { registerIfAppliance } from "../effects/register-if-appliance";

/**
 * Creates the player's game state on first access (GDD §9). It happens once in
 * the life of an account but is asked at the start of every action, so whoever
 * already has a café costs a single read. The café answers for all the rest,
 * because they are created in the same transaction and none is ever deleted:
 * state added to the game later needs a migration for the players of today.
 *
 * LOCKING INVARIANT: it runs BEFORE the café locks, also in a neighbor's
 * visit (two cafés locked in id order). So every step must only insert
 * missing rows (`on conflict do nothing`) and never lock or update an
 * existing row; otherwise two neighbors acting at each other's café could
 * deadlock. The café goes first, so two first visits of the same player, both
 * told that there is no café yet, queue on it, and the second changes nothing.
 */
export async function ensurePlayerInitialized(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  if (await ctx.cafe.hasCafe(playerId)) return;

  const { coins, premium } = STARTING_STATE;
  const [{ items }] = await Promise.all([
    ctx.cafe.createCafe({ playerId, now }),
    ctx.economy.openWallet({ playerId, coins, premium, now }),
    ctx.progression.initProgress({ playerId, now }),
    ctx.dining.initDining({ playerId, now }),
  ]);
  for (const item of items) await registerIfAppliance(ctx, item);
}
