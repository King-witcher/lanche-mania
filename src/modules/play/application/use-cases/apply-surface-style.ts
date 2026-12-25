import { ownsSurface } from "@/modules/cafe/client";
import { shopKeyOf } from "@/modules/catalog";
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";

export type ApplySurfaceStyleArgs = { surfaceKey: string };

/** Applies a floor, wall or door, buying it first when the player does not own it yet. */
export async function applySurfaceStyle(ctx: PlayContext, { surfaceKey }: ApplySurfaceStyleArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { ownedSurfaceKeys } = await ctx.cafe.getRoomView(playerId);

  if (!ownsSurface(surfaceKey, ownedSurfaceKeys)) {
    const level = await playerLevel(ctx);
    const { price, isNewPiece } = await ctx.cafe.acquireSurface({ playerId, surfaceKey, playerLevel: level, now });
    await ctx.economy.debit({
      playerId,
      currency: price.currency,
      amount: price.amount,
      reason: "surface_purchase",
      ref: surfaceKey,
      now,
    });
    // Another color is not another piece: it would be a cheap way to finish a mission.
    if (isNewPiece) await recordProgress(ctx, [{ type: "item_bought", itemKey: shopKeyOf(surfaceKey) }]);
  }
  await ctx.cafe.applySurface({ playerId, surfaceKey, now });
}
