import { findMission } from "@/modules/catalog";
import { missionsToOpen } from "../domain/mission-path";
import { isComplete, missionProgress, type ProgressEvent, type WorldFacts } from "../domain/missions";
import { tallyEvents, type EventTally } from "../domain/tallies";
import { advanceChallenges } from "./advance-challenges";
import type { MissionRecord, ProgressionDeps } from "./ports";

export type RecordEventsInput = {
  playerId: string;
  events: readonly ProgressEvent[];
  facts: WorldFacts;
  now: Date;
};

export type RecordEventsResult = {
  completedMissionKeys: string[];
  /** Titles, already with the blanks filled in. */
  completedChallenges: string[];
};

/**
 * Adds the events to the player's totals, re-evaluates the missions in
 * progress and opens the next ones of the path. A mission may open already
 * done, which opens another, until the slots hold only unfinished ones.
 * The open challenges move forward with the same events.
 * Call it with an empty `events` list after a level up, an expansion or a
 * mission claim. Needs the café lock: it reads the path before writing to it.
 */
export async function recordEvents(
  deps: ProgressionDeps,
  input: RecordEventsInput,
): Promise<RecordEventsResult> {
  const { progress } = deps;
  const { playerId, facts, now } = input;
  await progress.addTallies(playerId, tallyEvents(input.events));
  const tallies = await progress.listTallies(playerId);

  let path = await progress.listMissions(playerId);
  let toEvaluate = path;
  const completedMissionKeys: string[] = [];
  do {
    const evaluated = await Promise.all(toEvaluate.map((record) => evaluate(deps, record, tallies, input)));
    toEvaluate.forEach((record, i) => {
      const next = evaluated[i];
      if (next === record) return;
      path = path.map((r) => (r === record ? next : r));
      if (next.completedAt) completedMissionKeys.push(record.missionKey);
    });
    const keys = missionsToOpen(path, facts.level).map((mission) => mission.key);
    await progress.activateMissions(playerId, keys, now);
    toEvaluate = keys.map((missionKey) => ({ missionKey, progress: 0, completedAt: null, claimedAt: null }));
    path = [...path, ...toEvaluate];
  } while (toEvaluate.length > 0);

  return { completedMissionKeys, completedChallenges: await advanceChallenges(deps, input) };
}

/** Saves the new progress of a mission; returns the same record when nothing changed. */
async function evaluate(
  { progress }: ProgressionDeps,
  record: MissionRecord,
  tallies: readonly EventTally[],
  { playerId, facts, now }: RecordEventsInput,
): Promise<MissionRecord> {
  const mission = findMission(record.missionKey);
  if (!mission || record.completedAt) return record;

  const next = missionProgress(mission, record.progress, tallies, facts);
  const completedAt = isComplete(mission, next) ? now : null;
  if (next === record.progress && !completedAt) return record;

  await progress.saveMissionProgress(playerId, mission.key, next, completedAt);
  return { ...record, progress: next, completedAt };
}
