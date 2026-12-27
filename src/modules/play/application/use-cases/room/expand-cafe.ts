import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";
import { recordProgress } from "../../effects/record-progress";

/** Grows the café to the next tier (GDD §8); furniture keeps its tiles. */
export async function expandCafe(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { newTier, prices } = await ctx.cafe.expand({ playerId, playerLevel: level, now });
  for (const { currency, amount } of prices) {
    await ctx.economy.debit({ playerId, currency, amount, reason: "expansion", ref: `tier_${newTier}`, now });
  }
  await recordProgress(ctx);
}
