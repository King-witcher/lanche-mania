import type { PlayContext } from "../context";
import { stoveLevelOf } from "../stove-level";
import type { StoveArgs } from "./complete-prep-step";

/** Finishes a cooking dish now, paid in Diamantes. */
export async function rushCooking(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  const { playerId, now } = ctx;
  const stoveLevel = await stoveLevelOf(ctx, stoveId);
  const { premiumCost } = await ctx.kitchen.rushCooking({ playerId, stoveId, stoveLevel, now });
  await ctx.economy.debit({ playerId, currency: "premium", amount: premiumCost, reason: "rush", ref: stoveId, now });
}
