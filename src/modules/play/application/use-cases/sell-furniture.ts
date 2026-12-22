import { findFurniture, furnitureRefund } from "@/modules/catalog";
import type { PlayContext } from "../context";
import { releaseItem } from "../release-item";

export type SellFurnitureArgs = { itemId: string };

/** Removes a placed item and refunds part of its price. Stoves/counters must be empty. */
export async function sellFurniture(ctx: PlayContext, { itemId }: SellFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const item = await releaseItem(ctx, itemId);
  await ctx.cafe.removeItem({ playerId, itemId, now });

  const furniture = findFurniture(item.furnitureKey);
  const refund = furniture && furnitureRefund(furniture.price);
  if (refund && refund.amount > 0) {
    await ctx.economy.credit({
      playerId,
      currency: refund.currency,
      amount: refund.amount,
      reason: "furniture_refund",
      ref: item.furnitureKey,
      now,
    });
  }
}
