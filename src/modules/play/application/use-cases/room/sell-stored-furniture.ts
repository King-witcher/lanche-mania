import type { PlayContext } from "../../pipeline/context";
import { refundFurniture } from "../../effects/refund-furniture";

/** `inChest` is how many the player saw in the chest. */
export type SellStoredFurnitureArgs = { furnitureKey: string; count: number; inChest: number };

/** Sells equal pieces straight from the chest, for the same as in the room (GDD §8). */
export async function sellStoredFurniture(ctx: PlayContext, args: SellStoredFurnitureArgs): Promise<void> {
  await ctx.cafe.takeStoredItems({ playerId: ctx.playerId, ...args, now: ctx.now });
  await refundFurniture(ctx, args.furnitureKey, args.count);
}
