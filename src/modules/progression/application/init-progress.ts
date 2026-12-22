import { openNextMission } from "./open-next-mission";
import type { ProgressionDeps } from "./ports";

export type InitProgressInput = { playerId: string; now: Date };

/**
 * Idempotent. Besides creating the progress of a new player, it opens a
 * mission for whoever has none: those who had finished the path before the
 * catalog got new missions. Runs before the café locks, so it only inserts
 * missing rows; `play` evaluates the mission after them, with recordEvents.
 */
export async function initProgress(
  { progress }: ProgressionDeps,
  { playerId, now }: InitProgressInput,
): Promise<void> {
  await progress.createIfMissing(playerId, now);
  await openNextMission({ progress }, playerId, now);
}
