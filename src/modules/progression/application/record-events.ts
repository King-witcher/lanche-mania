import { findMission } from "@/modules/catalog";
import { applyEvents, isComplete, type ProgressEvent, type WorldFacts } from "../domain/missions";
import type { ProgressionDeps } from "./ports";

export type RecordEventsInput = {
  playerId: string;
  events: readonly ProgressEvent[];
  facts: WorldFacts;
  now: Date;
};

export type RecordEventsResult = { completedMissionKeys: string[] };

/**
 * Advances every active mission. Call it with an empty `events` list to
 * re-evaluate fact goals (level, expansion), e.g. after a level up or a
 * mission claim.
 */
export async function recordEvents(
  { progress }: ProgressionDeps,
  input: RecordEventsInput,
): Promise<RecordEventsResult> {
  const completedMissionKeys: string[] = [];
  const open = await progress.listOpenMissions(input.playerId);

  for (const record of open) {
    const mission = findMission(record.missionKey);
    if (!mission || record.completedAt) continue;

    const next = applyEvents(mission, record.progress, input.events, input.facts);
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
