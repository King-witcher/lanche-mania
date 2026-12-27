import type { PlayContext } from "../../pipeline/context";
import { payRewards } from "../../effects/pay-reward";

export type ClaimChallengeArgs = { challengeId: string };

export async function claimChallenge(ctx: PlayContext, { challengeId }: ClaimChallengeArgs): Promise<void> {
  await claimChallenges(ctx, [challengeId]);
}

/** Pays completed challenges. No XP: it sets the pace of the levels (GDD §7). */
export async function claimChallenges(ctx: PlayContext, challengeIds: readonly string[]): Promise<void> {
  const { playerId, now } = ctx;
  const claimed = await ctx.progression.claimChallenges({ playerId, challengeIds, now });
  await payRewards(
    ctx,
    claimed.map(({ key, reward }) => ({ reward, reason: "challenge_reward", ref: key })),
  );
}
