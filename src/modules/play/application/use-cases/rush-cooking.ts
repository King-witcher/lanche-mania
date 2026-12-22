import type { PlayContext } from "../context";
import type { StoveArgs } from "./complete-prep-step";

/** Finishes a cooking dish now, paid in Grãos de Ouro. */
export async function rushCooking(ctx: PlayContext, { stoveId }: StoveArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { premiumCost } = await ctx.kitchen.rushCooking({ playerId, stoveId, now });
  await ctx.economy.debit({ playerId, currency: "premium", amount: premiumCost, reason: "rush", ref: stoveId, now });
}
