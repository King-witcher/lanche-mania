import { LESSONS, MISSION_SLOTS, MISSIONS, type Mission } from "@/modules/catalog";
import { missionUnlockLevel } from "./mission-requirements";

/** A mission the player already received. */
export type PathRecord = { missionKey: string; completedAt: Date | null; claimedAt: Date | null };

/**
 * Missions to open now, in the order of the catalog, until the player has
 * MISSION_SLOTS in progress (GDD §7). A finished mission frees its slot even
 * before the claim.
 *
 * - The first mission stays alone until claimed: a new player learns to cook
 *   and to claim before having to choose.
 * - The path waits at a mission the level does not allow yet, instead of
 *   skipping it: its lesson comes before the next ones.
 */
export function missionsToOpen(received: readonly PathRecord[], level: number): Mission[] {
  const records = new Map(received.map((record) => [record.missionKey, record]));
  const [first] = MISSIONS;
  if (!records.get(first.key)?.claimedAt) return records.has(first.key) ? [] : [first];

  const unfinished = MISSIONS.filter((mission) => !records.get(mission.key)?.completedAt);
  const inProgress = unfinished.filter((mission) => records.has(mission.key));
  return reachable(unfinished, level)
    .slice(0, MISSION_SLOTS)
    .filter((mission) => !records.has(mission.key))
    .slice(0, Math.max(0, MISSION_SLOTS - inProgress.length));
}

/** Missions before the first locked one; never none, so there is always a goal on screen. */
function reachable(missions: readonly Mission[], level: number): readonly Mission[] {
  const locked = missions.findIndex((mission) => missionUnlockLevel(mission.goal) > level);
  return locked === -1 ? missions : missions.slice(0, Math.max(1, locked));
}

/** The missions that teach are all done: from here on, challenges (GDD §7). */
export function finishedLessons(received: readonly PathRecord[]): boolean {
  const done = new Set(received.filter(({ completedAt }) => completedAt).map(({ missionKey }) => missionKey));
  return LESSONS.every(({ key }) => done.has(key));
}
