import type { PlayContext } from "../../pipeline/context";
import { ensureHasCafe } from "../../neighbors/ensure-has-cafe";

export type SetFavoriteNeighborArgs = { neighborId: string; favorite: boolean };

/** Stars a neighbor (GDD §12): their café gets a lot close to the player's. */
export async function setFavoriteNeighbor(
  ctx: PlayContext,
  { neighborId, favorite }: SetFavoriteNeighborArgs,
): Promise<void> {
  const { playerId, now } = ctx;
  await ensureHasCafe(ctx, neighborId);
  await ctx.social.setFavorite({ playerId, neighborId, favorite, now });
}
