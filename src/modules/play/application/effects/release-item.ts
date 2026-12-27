import type { PlacedItemView } from "@/modules/cafe";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../pipeline/context";

/**
 * First step of taking an item off the room, to sell or to store: finds it and,
 * for a stove or counter, takes it out of the kitchen, which refuses one with food.
 */
export async function releaseItem(ctx: PlayContext, itemId: string): Promise<PlacedItemView> {
  const { playerId } = ctx;
  const { items } = await ctx.cafe.getRoomView(playerId);
  const item = items.find((i) => i.id === itemId);
  ensure(item, "cafe.item_not_found", { itemId });

  if (item.kind === "stove" || item.kind === "counter") {
    await ctx.kitchen.removeAppliance({ playerId, placedItemId: item.id });
  }
  return item;
}
