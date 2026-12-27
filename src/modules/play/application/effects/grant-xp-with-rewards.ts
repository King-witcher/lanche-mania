import type { ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "../pipeline/context";
import { payRewards } from "./pay-reward";
import { recordProgress } from "./record-progress";

/**
 * Grants XP, pays every level reward reached (GDD §7) and updates missions
 * (`events` plus the new level). Progression only reports rewards; paying
 * them is this orchestration's job. There is no notice for a level-up: the
 * screen sees the level change and celebrates it (ui/level-up).
 */
export async function grantXpWithRewards(
  ctx: PlayContext,
  amount: number,
  events: readonly ProgressEvent[] = [],
): Promise<void> {
  const { playerId, now } = ctx;
  if (amount > 0) {
    const { levelsGained } = await ctx.progression.grantXp({ playerId, amount, now });
    await payRewards(ctx, levelsGained.map(({ level, reward }) => ({ reward, reason: "level_reward", ref: `level_${level}` })));
  }
  await recordProgress(ctx, events);
}
