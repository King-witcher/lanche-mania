import { findMission } from "@/modules/catalog";
import { nextMission } from "../domain/missions";
import type { ProgressionDeps } from "./ports";

/**
 * Opens the next mission of the path, unless one is still open. Only inserts
 * a missing row, so it may run before the café locks.
 */
export async function openNextMission({ progress }: ProgressionDeps, playerId: string, now: Date): Promise<void> {
  const open = await progress.listOpenMissions(playerId);
  // A mission that left the catalog can never be claimed: it must not hold the path.
  if (open.some((record) => findMission(record.missionKey))) return;

  const next = nextMission(new Set(await progress.listClaimedMissionKeys(playerId)));
  if (next) await progress.activateMissions(playerId, [next.key], now);
}
