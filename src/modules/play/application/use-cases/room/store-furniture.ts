import type { PlayContext } from "../../pipeline/context";
import { releaseItem } from "../../effects/release-item";

export type StoreFurnitureArgs = { itemId: string };

/** Takes an item off the room and keeps it in the chest (GDD §8). Stoves/counters must be empty. */
export async function storeFurniture(ctx: PlayContext, { itemId }: StoreFurnitureArgs): Promise<void> {
  await releaseItem(ctx, itemId);
  await ctx.cafe.storeItem({ playerId: ctx.playerId, itemId, now: ctx.now });
}
