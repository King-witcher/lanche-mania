import type { ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "./context";
import { payReward } from "./pay-reward";
import { recordProgress } from "./record-progress";

/**
 * Grants XP, pays every level reward reached (GDD §7) and updates missions
 * (`events` plus the new level). Progression only reports rewards; paying
 * them is this orchestration's job.
 */
export async function grantXpWithRewards(
  ctx: PlayContext,
  amount: number,
  events: readonly ProgressEvent[] = [],
): Promise<void> {
  const { playerId, now } = ctx;
  if (amount > 0) {
    const { levelsGained } = await ctx.progression.grantXp({ playerId, amount, now });
    for (const { level, reward } of levelsGained) {
      await payReward(ctx, reward, "level_reward", `level_${level}`);
      ctx.notices.push(levelUpNotice(level, reward.coins, reward.premium));
    }
  }
  await recordProgress(ctx, events);
}

function levelUpNotice(level: number, coins: number, premium: number): string {
  const gains: string[] = [];
  if (coins > 0) gains.push(`+${coins} moedas`);
  if (premium > 0) gains.push(`+${premium} ${premium === 1 ? "Grão de Ouro" : "Grãos de Ouro"}`);
  const headline = `Você chegou ao nível ${level}!`;
  return gains.length > 0 ? `${headline} ${gains.join(", ")}` : headline;
}
