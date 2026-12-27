import { DomainError } from "@/shared/kernel";
import type { ProgressionDeps } from "./ports";

export type ClaimChallengesInput = { playerId: string; challengeIds: readonly string[]; now: Date };

export type ClaimedChallenge = { key: string; reward: { coins: number; premium: number } };

/** Marks the challenges as claimed, all or none. It does NOT pay the rewards: the caller (`play`) does. */
export async function claimChallenges(
  { challenges }: Pick<ProgressionDeps, "challenges">,
  { playerId, challengeIds, now }: ClaimChallengesInput,
): Promise<ClaimedChallenge[]> {
  // Without repeats: each one pays once.
  const ids = [...new Set(challengeIds)];
  const records = new Map((await challenges.findAll(playerId, ids)).map((record) => [record.id, record]));
  const claimed = ids.map((challengeId) => {
    const record = records.get(challengeId);
    if (!record) throw new DomainError("progression.unknown_challenge", undefined, { challengeId });
    if (record.claimedAt) throw new DomainError("progression.challenge_already_claimed", undefined, { challengeId });
    if (!record.completedAt) throw new DomainError("progression.challenge_not_completed", undefined, { challengeId });
    return { key: record.key, reward: record.reward };
  });

  await challenges.markClaimed(playerId, ids, now);
  return claimed;
}
