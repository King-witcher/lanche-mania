import type { PlayContext } from "../../pipeline/context";
import { claimChallenges } from "./claim-challenge";
import { claimMissions } from "./claim-mission";

/**
 * Pays every completed challenge and mission, including those a reward completes on the
 * way (its XP may reach the level another one asks for): each round claims all that are ready.
 */
export async function claimAllMissions(ctx: PlayContext): Promise<void> {
  const challenges = await ctx.progression.getChallengesView(ctx.playerId);
  await claimChallenges(
    ctx,
    challenges.filter(({ completed }) => completed).map(({ id }) => id),
  );
  for (;;) {
    const { missions } = await ctx.progression.getProgressView(ctx.playerId);
    const ready = missions.filter(({ completed }) => completed).map(({ key }) => key);
    if (ready.length === 0) return;
    await claimMissions(ctx, ready);
  }
}
