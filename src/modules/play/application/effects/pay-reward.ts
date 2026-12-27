import type { LevelReward } from "@/modules/catalog";
import type { LedgerReason } from "@/modules/economy";
import type { PlayContext } from "../pipeline/context";

export type Payout = { reward: LevelReward; reason: LedgerReason; ref: string };

/** Credits coins + premium rewards at once, each with its own ledger lines; zero amounts leave none. */
export async function payRewards(ctx: PlayContext, payouts: readonly Payout[]): Promise<void> {
  const { playerId, now } = ctx;
  const credits = payouts.flatMap(({ reward, reason, ref }) => [
    { currency: "coins" as const, amount: reward.coins, reason, ref },
    { currency: "premium" as const, amount: reward.premium, reason, ref },
  ]);
  await ctx.economy.creditAll({ playerId, credits, now });
}

export async function payReward(ctx: PlayContext, reward: LevelReward, reason: LedgerReason, ref: string): Promise<void> {
  await payRewards(ctx, [{ reward, reason, ref }]);
}
