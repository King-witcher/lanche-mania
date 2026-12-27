import { findMission, type Mission } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import type { ProgressionDeps } from "./ports";

export type ClaimMissionsInput = { playerId: string; missionKeys: readonly string[]; now: Date };

export type ClaimedMission = { key: string; reward: Mission["reward"] };

/**
 * Marks the missions as claimed, all or none. It does NOT pay the rewards: the
 * caller (`play`) credits coins/premium and calls grantXp(reward.xp), then
 * recordEvents, which opens what the claim or the new level allows.
 */
export async function claimMissions(
  { missions }: Pick<ProgressionDeps, "missions">,
  { playerId, missionKeys, now }: ClaimMissionsInput,
): Promise<ClaimedMission[]> {
  const records = new Map((await missions.list(playerId)).map((record) => [record.missionKey, record]));
  // Without repeats: each one pays once.
  const claimed = [...new Set(missionKeys)].map((missionKey) => {
    const mission = findMission(missionKey);
    if (!mission) throw new DomainError("progression.unknown_mission", undefined, { missionKey });
    const record = records.get(missionKey);
    if (record?.claimedAt) throw new DomainError("progression.mission_already_claimed", undefined, { missionKey });
    if (!record?.completedAt) throw new DomainError("progression.mission_not_completed", undefined, { missionKey });
    return { key: missionKey, reward: mission.reward };
  });

  await missions.markClaimed(
    playerId,
    claimed.map(({ key }) => key),
    now,
  );
  return claimed;
}
