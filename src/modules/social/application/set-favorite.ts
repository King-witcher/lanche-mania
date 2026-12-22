import { assertCanFavorite } from "../domain/city-lots";
import { assertNeighbors } from "../domain/neighbor-limits";
import type { SocialDeps } from "./ports";

export type SetFavoriteInput = { playerId: string; neighborId: string; favorite: boolean; now: Date };

/** Stars or unstars a neighbor; repeating it changes nothing. Caller holds the player's café lock. */
export async function setFavorite({ favorites }: SocialDeps, input: SetFavoriteInput): Promise<void> {
  const { playerId, neighborId, favorite, now } = input;
  assertNeighbors(playerId, neighborId);
  if (!favorite) return favorites.remove(playerId, neighborId);
  const current = await favorites.listByPlayer(playerId);
  if (current.includes(neighborId)) return;
  assertCanFavorite(current);
  await favorites.add(playerId, neighborId, now);
}
