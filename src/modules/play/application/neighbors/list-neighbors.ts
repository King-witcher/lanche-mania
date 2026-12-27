import type { LastActive } from "@/modules/dining";
import type { CurrentUser } from "@/modules/identity";
import { assignCityLots } from "@/modules/social";
import type { PlayContext } from "../pipeline/context";
import { playerLevel } from "../lookups/player-level";
import { residentNeighbors } from "../residents/resident-views";
import type { NeighborView } from "../contracts/snapshot";

/**
 * Every other player is a neighbor (GDD §12), as long as their café exists
 * (progress is created with it on the first visit to /play). Some of them
 * also get a lot in the city drawn around this player's café. The residents
 * come after them.
 * `users` is every account, asked for by the caller along with what else it needs.
 * `known` replaces what the database says about one player's last activity.
 */
export async function listNeighbors(ctx: PlayContext, users: readonly CurrentUser[], known?: LastActive): Promise<NeighborView[]> {
  const others = users.filter((u) => u.id !== ctx.playerId);
  const ids = others.map((u) => u.id);
  const [ownLevel, playerLevels, lastActives, favoriteIds, cafeNames] = await Promise.all([
    playerLevel(ctx),
    ctx.progression.listLevels(ids),
    ctx.dining.listLastActive(ids),
    ctx.social.listFavorites(ctx.playerId),
    ctx.cafe.listNames(ids),
  ]);
  const levels = new Map(playerLevels.map((l) => [l.playerId, l.level]));
  const activity = [...lastActives, ...(known ? [known] : [])];
  const lastActive = new Map(activity.map((a) => [a.playerId, a.lastSimulatedAt.getTime()]));
  const names = new Map(cafeNames.map((c) => [c.playerId, c.name]));
  const favorites = new Set(favoriteIds);

  const neighbors = others.flatMap((u) => {
    const level = levels.get(u.id);
    if (level === undefined) return [];
    return [{ ...u, cafeName: names.get(u.id) ?? null, level, favorite: favorites.has(u.id), isResident: false }];
  });
  const lots = assignCityLots(neighbors.map((n) => ({ ...n, lastActiveAt: lastActive.get(n.id) ?? null })));
  return [...neighbors.map((n) => ({ ...n, cityLot: lots.get(n.id) ?? null })), ...residentNeighbors(ownLevel)];
}
