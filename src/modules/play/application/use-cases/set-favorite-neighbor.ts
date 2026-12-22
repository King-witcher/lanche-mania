import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";

export type SetFavoriteNeighborArgs = { neighborId: string; favorite: boolean };

/** Stars a neighbor (GDD §12): their café gets a lot close to the player's. */
export async function setFavoriteNeighbor(
  ctx: PlayContext,
  { neighborId, favorite }: SetFavoriteNeighborArgs,
): Promise<void> {
  const { playerId, now } = ctx;
  // Without progress the player never opened the game: there is no café to show.
  const [progress] = await ctx.progression.listLevels([neighborId]);
  ensure(progress, SocialError.neighborNotFound);
  await ctx.social.setFavorite({ playerId, neighborId, favorite, now });
}
