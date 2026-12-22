import { STARTING_STATE } from "@/modules/catalog";
import type { PlayContext } from "./context";

/**
 * Creates the player's game state on first access (GDD §9). Every step is
 * idempotent, so it runs at the start of every action.
 */
export async function ensurePlayerInitialized(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const { created, items } = await ctx.cafe.createCafe({ playerId, now });

  if (created) {
    for (const item of items) {
      if (item.kind === "stove" || item.kind === "counter") {
        await ctx.kitchen.registerAppliance({ playerId, placedItemId: item.id, kind: item.kind });
      }
    }
  }

  await ctx.economy.openWallet({
    playerId,
    coins: STARTING_STATE.coins,
    premium: STARTING_STATE.premium,
    now,
  });
  await ctx.progression.initProgress({ playerId, now });
  await ctx.dining.initDining({ playerId, now });
}
