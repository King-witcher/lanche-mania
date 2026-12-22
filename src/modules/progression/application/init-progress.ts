import { initialMissions } from "../domain/missions";
import type { ProgressionDeps } from "./ports";

export type InitProgressInput = { playerId: string; now: Date };

/** Idempotent: safe to call for a player that already has progress. */
export async function initProgress({ progress }: ProgressionDeps, input: InitProgressInput): Promise<void> {
  const created = await progress.createIfMissing(input.playerId, input.now);
  if (!created) return;
  const keys = initialMissions().map((m) => m.key);
  await progress.activateMissions(input.playerId, keys, input.now);
}
