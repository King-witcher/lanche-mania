import type { PlayerLevel, ProgressionDeps } from "./ports";

/** Current level of each player that has progress (i.e. has opened the game). */
export async function listLevels(
  { progress }: ProgressionDeps,
  playerIds: readonly string[],
): Promise<PlayerLevel[]> {
  return progress.listLevels(playerIds);
}
