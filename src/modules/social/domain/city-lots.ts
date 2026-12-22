import { CITY_LOTS } from "@/modules/catalog";
import { ensure } from "@/shared/kernel";
import { SocialError } from "./errors";

export type LotCandidate = {
  id: string;
  favorite: boolean;
  /** Ms epoch; null when unknown. */
  lastActiveAt: number | null;
};

/**
 * Which neighbors have their café in the player's city, and in which lot
 * (0 is the closest). Favorites always fit; the lots left go to whoever
 * played last. Among the chosen ones the order depends only on being a
 * favorite and on the id (which grows with the account's age): playing never
 * moves a house by itself, only somebody getting or losing a lot does.
 */
export function assignCityLots(candidates: readonly LotCandidate[]): Map<string, number> {
  const chosen = [...candidates]
    .sort((a, b) => favoritesFirst(a, b) || (b.lastActiveAt ?? 0) - (a.lastActiveAt ?? 0) || byId(a, b))
    .slice(0, CITY_LOTS)
    .sort((a, b) => favoritesFirst(a, b) || byId(a, b));
  return new Map(chosen.map(({ id }, lot) => [id, lot]));
}

/** One favorite per lot, so a star is never an empty promise. */
export function assertCanFavorite(favoriteIds: readonly string[]): void {
  ensure(favoriteIds.length < CITY_LOTS, SocialError.favoriteLimit, { max: CITY_LOTS });
}

const favoritesFirst = (a: LotCandidate, b: LotCandidate) => Number(b.favorite) - Number(a.favorite);
const byId = (a: LotCandidate, b: LotCandidate) => (a.id < b.id ? -1 : 1);
