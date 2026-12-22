import type { PlayContext } from "../context";
import { claimMission } from "./claim-mission";

/**
 * Pays every completed mission, including those a reward completes on the
 * way (its XP may reach the level another one asks for).
 */
export async function claimAllMissions(ctx: PlayContext): Promise<void> {
  for (;;) {
    const { missions } = await ctx.progression.getProgressView(ctx.playerId);
    const completed = missions.filter((mission) => mission.completed);
    if (completed.length === 0) return;
    for (const { key } of completed) await claimMission(ctx, { missionKey: key });
  }
}
