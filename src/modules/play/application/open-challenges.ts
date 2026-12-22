import type { PlayContext } from "./context";
import { playerLevel } from "./player-level";

/**
 * Swaps the challenges of the day, and the goals with a deadline that ended,
 * for new ones (GDD §7). It runs after the sync: what sold while the player was
 * away belongs to the challenges they left open.
 */
export async function openChallenges(ctx: PlayContext): Promise<void> {
  const { playerId, now } = ctx;
  await ctx.progression.openChallenges({ playerId, now, describePlayer: () => describePlayer(ctx) });
}

async function describePlayer(ctx: PlayContext) {
  const { items, stored, ownedSurfaceKeys } = await ctx.cafe.getCafeView(ctx.playerId);
  const others = (await ctx.identity.listUsers()).map((user) => user.id).filter((id) => id !== ctx.playerId);
  const furnitureKeys = items.map((item) => item.furnitureKey);
  return {
    level: await playerLevel(ctx),
    hasNeighbors: (await ctx.progression.listLevels(others)).length > 0,
    furnitureKeys,
    ownedKeys: [...furnitureKeys, ...stored.map((piece) => piece.furnitureKey), ...ownedSurfaceKeys],
  };
}
