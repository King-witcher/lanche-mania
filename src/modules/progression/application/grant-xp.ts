import { addXp, type XpGain } from "../domain/levels";
import type { ProgressionDeps } from "./ports";
import { requireProgress } from "./require-progress";

export type GrantXpInput = { playerId: string; amount: number; now: Date };

/**
 * Adds XP and levels up. Level rewards are only reported in `levelsGained`:
 * crediting them is the caller's job (economy, via `play`). Needs the café lock:
 * it reads the XP before writing to it.
 */
export async function grantXp({ progress }: Pick<ProgressionDeps, "progress">, input: GrantXpInput): Promise<XpGain> {
  const current = requireProgress(await progress.find(input.playerId), input.playerId);
  const gain = addXp(current, input.amount);
  if (input.amount > 0) await progress.save(input.playerId, gain, input.now);
  return gain;
}
