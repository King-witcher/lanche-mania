import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";
import { recordProgress } from "../../effects/record-progress";

/** Hires one more waiter, within the level limit (GDD §6). */
export async function hireWaiter(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { price, waiter } = await ctx.dining.hireWaiter({ playerId, playerLevel: level, now });
  await ctx.economy.debit({ playerId, currency: "coins", amount: price, reason: "waiter_hire", ref: waiter.id, now });
  await recordProgress(ctx, [{ type: "waiter_hired", count: 1 }]);
}
