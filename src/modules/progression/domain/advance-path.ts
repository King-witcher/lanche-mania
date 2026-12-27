import { findMission } from "@/modules/catalog";
import { missionsToOpen, type PathRecord } from "./mission-path";
import { isComplete, missionProgress, type WorldFacts } from "./missions";
import type { EventTally } from "./tallies";

/** A mission the player received and how far it went. */
export type MissionRecord = PathRecord & { progress: number };

/**
 * Moves the missions in progress forward and opens the next ones of the path. A mission may
 * open already done, which opens another, until the slots hold only unfinished ones.
 * Returns only what changed: the opened ones and those with new progress.
 */
export function advancePath(path: readonly MissionRecord[], tallies: readonly EventTally[], facts: WorldFacts, now: Date): MissionRecord[] {
  const records = new Map(path.map((record) => [record.missionKey, record]));
  const changed = new Map<string, MissionRecord>();
  let toEvaluate = path;
  do {
    for (const record of toEvaluate) {
      const next = evaluate(record, tallies, facts, now);
      // An opened one is saved even with nothing done yet.
      if (next !== record || !records.has(record.missionKey)) changed.set(record.missionKey, next);
      records.set(record.missionKey, next);
    }
    toEvaluate = missionsToOpen([...records.values()], facts.level).map(({ key }) => opened(key));
  } while (toEvaluate.length > 0);
  return [...changed.values()];
}

const opened = (missionKey: string): MissionRecord => ({ missionKey, progress: 0, completedAt: null, claimedAt: null });

/** The same record when nothing changed. */
function evaluate(record: MissionRecord, tallies: readonly EventTally[], facts: WorldFacts, now: Date): MissionRecord {
  const mission = findMission(record.missionKey);
  if (!mission || record.completedAt) return record;

  const progress = missionProgress(mission, record.progress, tallies, facts);
  const completedAt = isComplete(mission, progress) ? now : null;
  return progress === record.progress && !completedAt ? record : { ...record, progress, completedAt };
}
