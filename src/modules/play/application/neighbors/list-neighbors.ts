import type { LastActive } from "@/modules/dining";
import { assignCityLots } from "@/modules/social";
import type { PlayContext } from "../context";
import type { NeighborView } from "../snapshot";

/**
 * Every other player is a neighbor (GDD §12), as long as their café exists
 * (progress is created with it on the first visit to /play). Some of them
 * also get a lot in the city drawn around this player's café.
 * `known` replaces what the database says about one player's last activity.
 */
export async function listNeighbors(ctx: PlayContext, known?: LastActive): Promise<NeighborView[]> {
  const others = (await ctx.identity.listUsers()).filter((u) => u.id !== ctx.playerId);
  const ids = others.map((u) => u.id);
  const [playerLevels, lastActives, favoriteIds] = await Promise.all([
    ctx.progression.listLevels(ids),
    ctx.dining.listLastActive(ids),
    ctx.social.listFavorites(ctx.playerId),
  ]);
  const levels = new Map(playerLevels.map((l) => [l.playerId, l.level]));
  const activity = [...lastActives, ...(known ? [known] : [])];
  const lastActive = new Map(activity.map((a) => [a.playerId, a.lastSimulatedAt.getTime()]));
  const favorites = new Set(favoriteIds);

  const neighbors = others.flatMap((u) => {
    const level = levels.get(u.id);
    if (level === undefined) return [];
    return [{ id: u.id, username: u.username, displayName: u.displayName, level, favorite: favorites.has(u.id) }];
  });
  const lots = assignCityLots(neighbors.map((n) => ({ ...n, lastActiveAt: lastActive.get(n.id) ?? null })));
  return neighbors.map((n) => ({ ...n, cityLot: lots.get(n.id) ?? null }));
}
