import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";
import { recordProgress } from "../../effects/record-progress";

/** Makes the whole house more comfortable (GDD §6). `toLevel` is the comfort level the player saw and confirmed. */
export async function improveComfort(ctx: PlayContext, { toLevel }: { toLevel: number }): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { newLevel, price } = await ctx.cafe.improveComfort({ playerId, toLevel, playerLevel: level, now });
  await ctx.economy.debit({
    playerId,
    currency: price.currency,
    amount: price.amount,
    reason: "comfort",
    ref: `comfort_${newLevel}`,
    now,
  });
  await recordProgress(ctx);
}
