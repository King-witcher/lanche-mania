import type { NeighborAction, NewNeighborAction } from "../domain/neighbor-action";
import type { OrderRecord } from "../domain/neighbor-limits";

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

export type SocialDeps = { actions: NeighborActionRepository; favorites: FavoriteRepository };
