import type { PlayContext } from "../../pipeline/context";
import { grantXpWithRewards } from "../../effects/grant-xp-with-rewards";
import { payRewards } from "../../effects/pay-reward";

export type ClaimMissionArgs = { missionKey: string };

export async function claimMission(ctx: PlayContext, { missionKey }: ClaimMissionArgs): Promise<void> {
  await claimMissions(ctx, [missionKey]);
}

/** Pays completed missions together: their XP is one gain, however many levels it reaches. */
export async function claimMissions(ctx: PlayContext, missionKeys: readonly string[]): Promise<void> {
  const { playerId, now } = ctx;
  const claimed = await ctx.progression.claimMissions({ playerId, missionKeys, now });
  await payRewards(
    ctx,
    claimed.map(({ key, reward }) => ({ reward, reason: "mission_reward", ref: key })),
  );
  // Also opens what the claims or a new level allow.
  await grantXpWithRewards(
    ctx,
    claimed.reduce((sum, { reward }) => sum + reward.xp, 0),
  );
}
