import { addXp, xpThresholds } from "../domain/levels";
import type { ProgressionDeps } from "./ports";
import { requireProgress } from "./require-progress";
import type { LevelProgressView } from "./views";

/**
 * How far into the level a player is, without the missions: what a neighbor may see.
 * `xpToCome`: what the customers since the last sync left, still to be granted.
 */
export async function getLevelProgress(
  { progress }: Pick<ProgressionDeps, "progress">,
  playerId: string,
  xpToCome = 0,
): Promise<LevelProgressView> {
  const saved = requireProgress(await progress.find(playerId), playerId);
  const { xp, level } = xpToCome > 0 ? addXp(saved, xpToCome) : saved;
  const { current, next } = xpThresholds(level);
  return { xp, level, xpForCurrentLevel: current, xpForNextLevel: next };
}
