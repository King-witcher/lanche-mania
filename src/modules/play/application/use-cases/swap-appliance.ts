import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";

/** `fromKey` is the piece the player saw in the room. */
export type SwapApplianceArgs = { itemId: string; fromKey: string; toKey: string };

/**
 * Swaps a plain stove (GDD §4) or a counter (GDD §5) for another model, even with food on it. It counts
 * as buying that model, but not as one more piece: the café has as many as before.
 */
export async function swapAppliance(ctx: PlayContext, args: SwapApplianceArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { item, price } = await ctx.cafe.swapAppliance({ playerId, ...args, playerLevel: await playerLevel(ctx), now });
  const { currency, amount } = price;
  const entry = { playerId, currency, ref: item.furnitureKey, now };
  if (amount >= 0) await ctx.economy.debit({ ...entry, amount, reason: "furniture_purchase" });
  else await ctx.economy.credit({ ...entry, amount: -amount, reason: "furniture_refund" });
  await recordProgress(ctx, [{ type: "item_bought", itemKey: item.furnitureKey }]);
}
