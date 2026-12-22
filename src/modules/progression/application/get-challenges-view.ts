import { challengeText } from "../domain/challenges/challenge-text";
import type { ProgressionDeps } from "./ports";
import type { ChallengeView } from "./views";

/** The open challenges and the rewards waiting to be claimed, even past the deadline. */
export async function getChallengesView({ challenges }: ProgressionDeps, playerId: string): Promise<ChallengeView[]> {
  const records = await challenges.listOpen(playerId);
  return records.map(({ id, track, size, key, goal, progress, completedAt, endsAt, reward }) => ({
    id,
    track,
    size,
    ...challengeText(key, goal),
    progress,
    target: goal.count,
    completed: completedAt !== null,
    endsAt: endsAt.getTime(),
    reward,
  }));
}
