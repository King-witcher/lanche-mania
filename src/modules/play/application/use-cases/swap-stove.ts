import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";
import type { StoveArgs } from "./stove-args";

export type SwapStoveArgs = StoveArgs & { furnitureKey: string };

/**
 * Swaps a plain stove for another model (GDD §4), even with a dish on it. It counts
 * as buying that model, but not as one more stove: the café has as many as before.
 */
export async function swapStove(ctx: PlayContext, { stoveId, furnitureKey }: SwapStoveArgs): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { item, price } = await ctx.cafe.swapStove({ playerId, itemId: stoveId, toKey: furnitureKey, playerLevel: level, now });
  await ctx.economy.debit({ playerId, ...price, reason: "furniture_purchase", ref: item.furnitureKey, now });
  await recordProgress(ctx, [{ type: "item_bought", itemKey: item.furnitureKey }]);
}
