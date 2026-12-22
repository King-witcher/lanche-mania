import type { PlayContext } from "../context";
import { payReward } from "../pay-reward";
import { playerLevel } from "../player-level";

/** Today's stamp on the loyalty card, paid by the player's current level. */
export async function stampLoyaltyCard(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { card, stamp, reward } = await ctx.progression.stampLoyaltyCard({ playerId, playerLevel: level, now });
  await payReward(ctx, reward, "daily_stamp", `card_${card}_stamp_${stamp}`);
}
