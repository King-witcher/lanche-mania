import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";

export type BuyXpBoostArgs = { packKey: string };

/** Double XP for the next servings sold (GDD §7), paid in Diamantes, once a day. */
export async function buyXpBoost(ctx: PlayContext, { packKey }: BuyXpBoostArgs): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { price } = await ctx.progression.buyXpBoost({ playerId, packKey, playerLevel: level, now });
  await ctx.economy.debit({ playerId, ...price, reason: "xp_boost", ref: `${packKey}_level_${level}`, now });
}
