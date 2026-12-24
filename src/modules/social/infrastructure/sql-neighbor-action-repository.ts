import type { Db } from "@/shared/db";
import type { NeighborActionRepository } from "../application/ports";
import type { Favor, NeighborAction, NewNeighborAction } from "../domain/neighbor-action";
import type { OrderRecord } from "../domain/neighbor-limits";

export class SqlNeighborActionRepository implements NeighborActionRepository {
  constructor(private readonly db: Db) {}

  async insert(a: NewNeighborAction): Promise<void> {
    await this.db`
      insert into social.neighbor_actions
        (visitor_id, host_id, kind, recipe_key, servings, coins, host_xp, mess_slot, created_at)
      values
        (${a.visitorId}, ${a.hostId}, ${a.kind}, ${a.recipeKey}, ${a.servings}, ${a.coins}, ${a.hostXp}, ${a.messSlot}, ${a.createdAt})
    `;
  }

  async listOrdersSince(visitorId: string, since: Date): Promise<OrderRecord[]> {
    return this.db<OrderRecord[]>`
      select servings, created_at as at from social.neighbor_actions
       where visitor_id = ${visitorId} and kind = 'order' and created_at > ${since}
    `;
  }

  async listFavorsSince(visitorId: string, hostId: string, since: Date): Promise<Favor[]> {
    return this.db<Favor[]>`
      select kind, created_at as at from social.neighbor_actions
       where visitor_id = ${visitorId} and host_id = ${hostId}
         and kind <> 'order' and created_at > ${since}
    `;
  }

  async listCleanedMesses(hostId: string, oldestSlot: number): Promise<number[]> {
    const rows = await this.db<{ messSlot: number }[]>`
      select mess_slot from social.neighbor_actions
       where host_id = ${hostId} and mess_slot >= ${oldestSlot}
    `;
    return rows.map(({ messSlot }) => messSlot);
  }

  async takeUnseen(hostId: string, now: Date, limit: number): Promise<NeighborAction[]> {
    // Everything unseen is marked seen; only the newest `limit` are returned for toasts.
    const rows = await this.db<NeighborAction[]>`
      update social.neighbor_actions set seen_at = ${now}
       where host_id = ${hostId} and seen_at is null
      returning id, visitor_id, host_id, kind, recipe_key, servings, coins, host_xp, mess_slot, created_at
    `;
    return [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).slice(-limit);
  }
}
