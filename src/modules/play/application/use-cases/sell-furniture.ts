import { findFurniture } from "@/modules/catalog";
import type { PlayContext } from "../context";
import { releaseItem } from "../release-item";

export type SellFurnitureArgs = { itemId: string };

/** Refund rate when selling furniture back (GDD §3), rounded down. */
const REFUND_RATE = 0.5;

/** Removes a placed item and refunds half its price. Stoves/counters must be empty. */
export async function sellFurniture(ctx: PlayContext, { itemId }: SellFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const item = await releaseItem(ctx, itemId);
  await ctx.cafe.removeItem({ playerId, itemId, now });

  const price = findFurniture(item.furnitureKey)?.price;
  const refund = price ? Math.floor(price.amount * REFUND_RATE) : 0;
  if (price && refund > 0) {
    await ctx.economy.credit({
      playerId,
      currency: price.currency,
      amount: refund,
      reason: "furniture_refund",
      ref: item.furnitureKey,
      now,
    });
  }
}
