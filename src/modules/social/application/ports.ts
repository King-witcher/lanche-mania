import type { NeighborAction, NewNeighborAction } from "../domain/neighbor-action";
import type { OrderRecord } from "../domain/neighbor-limits";
import type { Tile } from "../domain/stroll";

export interface NeighborActionRepository {
  insert(action: NewNeighborAction): Promise<void>;
  /** Orders this visitor placed at any neighbor since `since`. */
  listOrdersSince(visitorId: string, since: Date): Promise<OrderRecord[]>;
  /** When this visitor helped this host since `since`. */
  listHelpsSince(visitorId: string, hostId: string, since: Date): Promise<Date[]>;
  /** Actions at the host's café the host has not seen yet, oldest first; marks them seen. */
  takeUnseen(hostId: string, now: Date, limit: number): Promise<NeighborAction[]>;
}

export interface FavoriteRepository {
  /** Ids of the neighbors this player starred. */
  listByPlayer(playerId: string): Promise<string[]>;
  add(playerId: string, neighborId: string, now: Date): Promise<void>;
  remove(playerId: string, neighborId: string): Promise<void>;
}

export type VisitRecord = { visitorId: string; hostId: string; path: readonly Tile[]; startedAt: Date; seenAt: Date };

export interface VisitRepository {
  find(visitorId: string): Promise<VisitRecord | null>;
  /** Those seen after `since`. */
  listByHost(hostId: string, since: Date): Promise<VisitRecord[]>;
  /*
   * Requests of the same visitor may arrive out of order: in all three, one
   * older than the last walk (or than the leaving) changes nothing.
   */
  save(visit: VisitRecord): Promise<void>;
  /** Marks the visitor as seen now. */
  renew(visitorId: string, hostId: string, now: Date): Promise<void>;
  end(visitorId: string, hostId: string, now: Date): Promise<void>;
}

export type SocialDeps = { actions: NeighborActionRepository; favorites: FavoriteRepository; visits: VisitRepository };
