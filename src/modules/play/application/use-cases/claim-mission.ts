import type { PlayContext } from "../context";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import { payReward } from "../pay-reward";

export type ClaimMissionArgs = { missionKey: string };

/** Pays a completed mission; the next one of the path opens. */
export async function claimMission(ctx: PlayContext, { missionKey }: ClaimMissionArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { reward } = await ctx.progression.claimMission({ playerId, missionKey, now });
  await payReward(ctx, reward, "mission_reward", missionKey);
  // Also evaluates the mission that just opened against the current facts.
  await grantXpWithRewards(ctx, reward.xp);
}
