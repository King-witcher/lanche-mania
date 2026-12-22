import type { ProgressionDeps } from "./ports";

export type InitProgressInput = { playerId: string; now: Date };

/**
 * Idempotent. Runs before the café locks, so it only inserts the missing row
 * of a new player; `play` opens the missions after them, with recordEvents.
 */
export async function initProgress(
  { progress }: ProgressionDeps,
  { playerId, now }: InitProgressInput,
): Promise<void> {
  await progress.createIfMissing(playerId, now);
}
