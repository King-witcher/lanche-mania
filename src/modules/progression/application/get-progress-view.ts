import { MISSIONS } from "@/modules/catalog";
import { xpThresholds } from "../domain/levels";
import type { MissionRecord } from "../domain/advance-path";
import { finishedLessons } from "../domain/mission-path";
import { missionTarget } from "../domain/missions";
import { subjectsOf } from "../domain/tallies";
import type { ProgressionDeps } from "./ports";
import { requireProgress } from "./require-progress";
import type { MissionView, ProgressView } from "./views";

export async function getProgressView(
  { progress, missions }: Pick<ProgressionDeps, "progress" | "missions">,
  playerId: string,
): Promise<ProgressView> {
  const [found, path, tallies] = await Promise.all([
    progress.find(playerId),
    missions.list(playerId),
    missions.listTallies(playerId),
  ]);
  const state = requireProgress(found, playerId);
  const unclaimed = path.filter((r) => !r.claimedAt);
  const open = new Map(unclaimed.map((r) => [r.missionKey, r]));
  const thresholds = xpThresholds(state.level);

  return {
    xp: state.xp,
    level: state.level,
    xpForCurrentLevel: thresholds.current,
    xpForNextLevel: thresholds.next,
    missions: MISSIONS.filter((m) => open.has(m.key)).map((m) =>
      toMissionView(m.key, missionTarget(m.goal), open.get(m.key)!),
    ),
    learning: !finishedLessons(path),
    servedRecipeKeys: subjectsOf(tallies, "recipe_cooked"),
  };
}

function toMissionView(key: string, target: number, record: MissionRecord): MissionView {
  return {
    key,
    progress: record.progress,
    target,
    completed: record.completedAt !== null,
    claimed: record.claimedAt !== null,
  };
}
