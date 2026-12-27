import type { PlayContext } from "../../pipeline/context";
import { refundFurniture } from "../../effects/refund-furniture";
import { releaseItem } from "../../effects/release-item";

export type SellFurnitureArgs = { itemId: string };

/** Removes a placed item and refunds part of its price. Stoves/counters must be empty. */
export async function sellFurniture(ctx: PlayContext, { itemId }: SellFurnitureArgs): Promise<void> {
  const item = await releaseItem(ctx, itemId);
  await ctx.cafe.removeItem({ playerId: ctx.playerId, itemId, now: ctx.now });
  await refundFurniture(ctx, item.furnitureKey);
}
