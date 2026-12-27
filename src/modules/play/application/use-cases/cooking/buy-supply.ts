import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";

export type BuySupplyArgs = { supplyKey: string; count: number };

/** Stocks the pantry with seasoning jars or potions (GDD §4). */
export async function buySupply(ctx: PlayContext, { supplyKey, count }: BuySupplyArgs): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { price } = await ctx.kitchen.stockPantry({ playerId, supplyKey, count, playerLevel: level, now });
  await ctx.economy.debit({ playerId, ...price, reason: "supply_purchase", ref: supplyKey, now });
}
