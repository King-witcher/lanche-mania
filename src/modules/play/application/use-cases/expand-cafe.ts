import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";

/** Grows the café to the next tier (GDD §8); furniture keeps its tiles. */
export async function expandCafe(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { newTier, price } = await ctx.cafe.expand({ playerId, playerLevel: level, now });
  await ctx.economy.debit({
    playerId,
    currency: price.currency,
    amount: price.amount,
    reason: "expansion",
    ref: `tier_${newTier}`,
    now,
  });
  await recordProgress(ctx);
}
