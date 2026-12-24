import { xpThresholds } from "../domain/levels";
import type { ProgressionDeps } from "./ports";
import { requireProgress } from "./require-progress";
import type { LevelProgressView } from "./views";

/** How far into the level a player is, without the missions: what a neighbor may see. */
export async function getLevelProgress({ progress }: Pick<ProgressionDeps, "progress">, playerId: string): Promise<LevelProgressView> {
  const { xp, level } = requireProgress(await progress.find(playerId), playerId);
  const { current, next } = xpThresholds(level);
  return { xp, level, xpForCurrentLevel: current, xpForNextLevel: next };
}
