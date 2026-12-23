import { STARTING_STATE } from "@/modules/catalog";
import type { PlayContext } from "./context";
import { registerIfAppliance } from "./register-if-appliance";

/**
 * Creates the player's game state on first access (GDD §9). Every step is
 * idempotent, so it runs at the start of every action.
 *
 * LOCKING INVARIANT: it runs BEFORE the café locks, also in a neighbor's
 * visit (two cafés locked in id order). So every step must only insert
 * missing rows (`on conflict do nothing`) and never lock or update an
 * existing row; otherwise two neighbors acting at each other's café could
 * deadlock. The café goes first, so two first visits of the same player queue on it.
 */
export async function ensurePlayerInitialized(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const { coins, premium } = STARTING_STATE;
  const [{ items }] = await Promise.all([
    ctx.cafe.createCafe({ playerId, now }),
    ctx.economy.openWallet({ playerId, coins, premium, now }),
    ctx.progression.initProgress({ playerId, now }),
    ctx.dining.initDining({ playerId, now }),
  ]);
  for (const item of items) await registerIfAppliance(ctx, item);
}
