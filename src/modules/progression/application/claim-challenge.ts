import { DomainError } from "@/shared/kernel";
import type { ProgressionDeps } from "./ports";

export type ClaimChallengeInput = { playerId: string; challengeId: string; now: Date };

export type ClaimChallengeResult = { key: string; reward: { coins: number; premium: number } };

/** Marks a challenge as claimed. It does NOT pay the reward: the caller (`play`) does. */
export async function claimChallenge(
  { challenges }: ProgressionDeps,
  { playerId, challengeId, now }: ClaimChallengeInput,
): Promise<ClaimChallengeResult> {
  const record = await challenges.find(playerId, challengeId);
  if (!record) throw new DomainError("progression.unknown_challenge", undefined, { challengeId });
  if (record.claimedAt) throw new DomainError("progression.challenge_already_claimed", undefined, { challengeId });
  if (!record.completedAt) throw new DomainError("progression.challenge_not_completed", undefined, { challengeId });

  await challenges.markClaimed(playerId, record.id, now);
  return { key: record.key, reward: record.reward };
}
