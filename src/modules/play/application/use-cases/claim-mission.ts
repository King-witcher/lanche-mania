import type { PlayContext } from "../context";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import { payReward } from "../pay-reward";

export type ClaimMissionArgs = { missionKey: string };

/** Pays a completed mission; the next missions of the chain become active. */
export async function claimMission(ctx: PlayContext, { missionKey }: ClaimMissionArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { reward } = await ctx.progression.claimMission({ playerId, missionKey, now });
  await payReward(ctx, reward, "mission_reward", missionKey);
  // Also evaluates the newly activated missions against the current facts.
  await grantXpWithRewards(ctx, reward.xp);
}
