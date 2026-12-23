import { advance, isDone, lateEvents } from "../domain/challenges/challenge-progress";
import { challengeText } from "../domain/challenges/challenge-text";
import { gameDay } from "../domain/game-day";
import type { ProgressionDeps } from "./ports";
import type { RecordEventsInput } from "./record-events";

/** Moves the open challenges forward and returns the titles of the ones just done. */
export async function advanceChallenges(
  { challenges }: Pick<ProgressionDeps, "challenges">,
  { playerId, events, facts, now }: RecordEventsInput,
): Promise<string[]> {
  const completed: string[] = [];
  const saves: Promise<void>[] = [];
  for (const record of await challenges.listOpen(playerId)) {
    if (record.completedAt) continue;
    const next = advance(record.goal, record, record.endsAt > now ? events : lateEvents(events), facts, gameDay(now));
    const done = isDone(record.goal, next);
    if (next === record && !done) continue;
    saves.push(challenges.saveProgress(playerId, record.id, next, done ? now : null));
    if (done) completed.push(challengeText(record.key, record.goal).title);
  }
  await Promise.all(saves);
  return completed;
}
