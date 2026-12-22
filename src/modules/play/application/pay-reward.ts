import type { LevelReward } from "@/modules/catalog";
import type { LedgerReason } from "@/modules/economy";
import type { PlayContext } from "./context";

/** Credits a coins + premium reward, skipping zero amounts (no ledger noise). */
export async function payReward(
  ctx: PlayContext,
  reward: LevelReward,
  reason: LedgerReason,
  ref: string,
): Promise<void> {
  const { playerId, now } = ctx;
  if (reward.coins > 0) {
    await ctx.economy.credit({ playerId, currency: "coins", amount: reward.coins, reason, ref, now });
  }
  if (reward.premium > 0) {
    await ctx.economy.credit({ playerId, currency: "premium", amount: reward.premium, reason, ref, now });
  }
}
