import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";

export type ApplySurfaceStyleArgs = { surfaceKey: string };

/** Applies a floor, wall or door, buying it first when the player does not own it yet. */
export async function applySurfaceStyle(ctx: PlayContext, { surfaceKey }: ApplySurfaceStyleArgs): Promise<void> {
  const { playerId, now } = ctx;
  const { ownedSurfaceKeys } = await ctx.cafe.getCafeView(playerId);

  if (!ownedSurfaceKeys.includes(surfaceKey)) {
    const level = await playerLevel(ctx);
    const { price } = await ctx.cafe.acquireSurface({ playerId, surfaceKey, playerLevel: level, now });
    await ctx.economy.debit({
      playerId,
      currency: price.currency,
      amount: price.amount,
      reason: "surface_purchase",
      ref: surfaceKey,
      now,
    });
  }
  await ctx.cafe.applySurface({ playerId, surfaceKey, now });
}
