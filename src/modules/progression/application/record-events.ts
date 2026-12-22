import { findMission } from "@/modules/catalog";
import { isComplete, missionProgress, type ProgressEvent, type WorldFacts } from "../domain/missions";
import { tallyEvents } from "../domain/tallies";
import type { ProgressionDeps } from "./ports";

export type RecordEventsInput = {
  playerId: string;
  events: readonly ProgressEvent[];
  facts: WorldFacts;
  now: Date;
};

export type RecordEventsResult = { completedMissionKeys: string[] };

/**
 * Adds the events to the player's totals and re-evaluates every active
 * mission against them. Call it with an empty `events` list after a level
 * up, an expansion or a mission claim: a mission that just became active may
 * already be done.
 */
export async function recordEvents(
  { progress }: ProgressionDeps,
  input: RecordEventsInput,
): Promise<RecordEventsResult> {
  await progress.addTallies(input.playerId, tallyEvents(input.events));
  const tallies = await progress.listTallies(input.playerId);

  const completedMissionKeys: string[] = [];
  const open = await progress.listOpenMissions(input.playerId);

  for (const record of open) {
    const mission = findMission(record.missionKey);
    if (!mission || record.completedAt) continue;

    const next = missionProgress(mission, record.progress, tallies, input.facts);
    const completed = isComplete(mission, next);
    if (next === record.progress && !completed) continue;

    await progress.saveMissionProgress(
      input.playerId,
      mission.key,
      next,
      completed ? input.now : null,
    );
    if (completed) completedMissionKeys.push(mission.key);
  }
  return { completedMissionKeys };
}
