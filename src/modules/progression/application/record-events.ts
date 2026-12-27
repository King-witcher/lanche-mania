import { advancePath } from "../domain/advance-path";
import type { ProgressEvent, WorldFacts } from "../domain/missions";
import { tallyEvents } from "../domain/tallies";
import { advanceChallenges } from "./advance-challenges";
import type { ProgressionDeps } from "./ports";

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
 * progress and opens the next ones of the path (`advancePath`).
 * The open challenges move forward with the same events.
 * Call it with an empty `events` list after a level up, an expansion or a
 * mission claim. Needs the café lock: it reads the path before writing to it.
 */
export async function recordEvents(
  deps: Pick<ProgressionDeps, "missions" | "challenges">,
  input: RecordEventsInput,
): Promise<RecordEventsResult> {
  const { missions } = deps;
  const { playerId, facts, now } = input;
  await missions.addTallies(playerId, tallyEvents(input.events));
  const [path, tallies] = await Promise.all([missions.list(playerId), missions.listTallies(playerId)]);

  const changed = advancePath(path, tallies, facts, now);
  const [completedChallenges] = await Promise.all([advanceChallenges(deps, input), missions.save(playerId, changed, now)]);
  return {
    completedMissionKeys: changed.filter(({ completedAt }) => completedAt).map(({ missionKey }) => missionKey),
    completedChallenges,
  };
}
