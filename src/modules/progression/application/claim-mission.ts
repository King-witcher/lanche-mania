import { findMission, type Mission } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { missionsUnlockedBy } from "../domain/missions";
import type { ProgressionDeps } from "./ports";

export type ClaimMissionInput = { playerId: string; missionKey: string; now: Date };

export type ClaimMissionResult = { reward: Mission["reward"] };

/**
 * Marks the mission as claimed and activates the next ones in the chain.
 * It does NOT pay the reward: the caller (`play`) credits coins/premium and
 * calls grantXp(reward.xp), then recordEvents to evaluate the new missions.
 */
export async function claimMission(
  { progress }: ProgressionDeps,
  input: ClaimMissionInput,
): Promise<ClaimMissionResult> {
  const { playerId, missionKey, now } = input;
  const mission = findMission(missionKey);
  if (!mission) throw new DomainError("progression.unknown_mission", undefined, { missionKey });

  const record = await progress.findMission(playerId, missionKey);
  if (record?.claimedAt) {
    throw new DomainError("progression.mission_already_claimed", undefined, { missionKey });
  }
  if (!record?.completedAt) {
    throw new DomainError("progression.mission_not_completed", undefined, { missionKey });
  }

  await progress.markClaimed(playerId, missionKey, now);
  const next = missionsUnlockedBy(missionKey).map((m) => m.key);
  if (next.length > 0) await progress.activateMissions(playerId, next, now);
  return { reward: mission.reward };
}
