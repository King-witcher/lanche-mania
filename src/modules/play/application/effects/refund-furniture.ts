import { findFurniture, resaleOf } from "@/modules/catalog";
import type { PlayContext } from "../pipeline/context";

/** Pays back part of the price of pieces just sold; nothing for a present. */
export async function refundFurniture(ctx: PlayContext, furnitureKey: string, count = 1): Promise<void> {
  const furniture = findFurniture(furnitureKey);
  const refund = furniture && resaleOf(furniture);
  if (!refund || refund.amount <= 0) return;
  await ctx.economy.credit({
    playerId: ctx.playerId,
    currency: refund.currency,
    amount: refund.amount * count,
    reason: "furniture_refund",
    ref: furnitureKey,
    now: ctx.now,
  });
}
