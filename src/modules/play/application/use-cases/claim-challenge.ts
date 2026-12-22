import type { PlayContext } from "../context";
import { payReward } from "../pay-reward";

export type ClaimChallengeArgs = { challengeId: string };

/** Pays a completed challenge. No XP: it sets the pace of the levels (GDD §7). */
export async function claimChallenge(ctx: PlayContext, { challengeId }: ClaimChallengeArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { key, reward } = await ctx.progression.claimChallenge({ playerId, challengeId, now });
  await payReward(ctx, reward, "challenge_reward", key);
}
