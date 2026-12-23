import type { ProgressionDeps } from "./ports";
import { requireProgress } from "./require-progress";

/** Only the level: the whole progress view reads much more. */
export async function getLevel({ progress }: ProgressionDeps, playerId: string): Promise<number> {
  return requireProgress(await progress.find(playerId), playerId).level;
}
