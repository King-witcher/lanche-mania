import { findFurniture } from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";

export type SellFurnitureArgs = { itemId: string };

/** Refund rate when selling furniture back (GDD §3), rounded down. */
const REFUND_RATE = 0.5;

/** Removes a placed item and refunds half its price. Stoves/counters must be empty. */
export async function sellFurniture(ctx: PlayContext, { itemId }: SellFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { items } = await ctx.cafe.getCafeView(playerId);
  const item = items.find((i) => i.id === itemId);
  ensure(item, "cafe.item_not_found", { itemId });

  if (item.kind === "stove" || item.kind === "counter") {
    // Refuses a stove with food or a counter with servings.
    await ctx.kitchen.removeAppliance({ playerId, placedItemId: item.id });
  }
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
