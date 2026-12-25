import { findFurniture, furnitureRefund } from "@/modules/catalog";
import type { PlayContext } from "./context";

/** Pays back part of the price of pieces just sold. */
export async function refundFurniture(ctx: PlayContext, furnitureKey: string, count = 1): Promise<void> {
  const furniture = findFurniture(furnitureKey);
  const refund = furniture && furnitureRefund(furniture.price);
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
