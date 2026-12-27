import { shopKeyOf } from "@/modules/catalog";
import type { PlayContext } from "../../pipeline/context";
import { playerLevel } from "../../lookups/player-level";
import { recordProgress } from "../../effects/record-progress";

/** `fromKey` is the piece the player saw in the room, and `quantity`, how many of them they agreed to swap: that one alone, or all the equal ones. */
export type SwapPiecesArgs = { itemId: string; fromKey: string; toKey: string; quantity: number };

/**
 * Swaps placed pieces for another model, where they stand (GDD §8): stoves and counters keep the food on them. It counts
 * as buying that model, but not as more pieces: the café has as many as before.
 */
export async function swapPieces(ctx: PlayContext, args: SwapPiecesArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { price } = await ctx.cafe.swapPieces({ playerId, ...args, playerLevel: await playerLevel(ctx), now });
  const { currency, amount } = price;
  const entry = { playerId, currency, ref: args.toKey, now };
  if (amount > 0) await ctx.economy.debit({ ...entry, amount, reason: "furniture_purchase" });
  else if (amount < 0) await ctx.economy.credit({ ...entry, amount: -amount, reason: "furniture_refund" });
  await recordProgress(ctx, [{ type: "item_bought", itemKey: shopKeyOf(args.toKey) }]);
}
