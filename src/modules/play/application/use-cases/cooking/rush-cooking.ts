import type { PlayContext } from "../../pipeline/context";
import type { StoveArgs } from "./stove-args";

export type RushArgs = StoveArgs & { amount: "hour" | "all" };

/** Takes an hour off a cooking dish, or finishes it now, paid in Diamantes. */
export async function rushCooking(ctx: PlayContext, { stoveId, amount }: RushArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { premiumCost } = await ctx.kitchen.rushCooking({ playerId, stoveId, amount, now });
  await ctx.economy.debit({ playerId, currency: "premium", amount: premiumCost, reason: "rush", ref: stoveId, now });
}
