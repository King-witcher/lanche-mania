import type { Db } from "@/shared/db";
import type { NeighborActionRepository } from "../application/ports";
import type { NeighborAction, NewNeighborAction } from "../domain/neighbor-action";
import type { OrderRecord } from "../domain/neighbor-limits";

export class SqlNeighborActionRepository implements NeighborActionRepository {
  constructor(private readonly db: Db) {}

  async insert(a: NewNeighborAction): Promise<void> {
    await this.db`
      insert into social.neighbor_actions
        (visitor_id, host_id, kind, recipe_key, servings, coins, host_xp, created_at)
      values
        (${a.visitorId}, ${a.hostId}, ${a.kind}, ${a.recipeKey}, ${a.servings}, ${a.coins}, ${a.hostXp}, ${a.createdAt})
    `;
  }

  async listOrdersSince(visitorId: string, since: Date): Promise<OrderRecord[]> {
    return this.db<OrderRecord[]>`
      select servings, created_at as at from social.neighbor_actions
       where visitor_id = ${visitorId} and kind = 'order' and created_at > ${since}
    `;
  }

  async listHelpsSince(visitorId: string, hostId: string, since: Date): Promise<Date[]> {
    const rows = await this.db<{ createdAt: Date }[]>`
      select created_at from social.neighbor_actions
       where visitor_id = ${visitorId} and host_id = ${hostId}
         and kind <> 'order' and created_at > ${since}
    `;
    return rows.map((r) => r.createdAt);
  }

  async takeUnseen(hostId: string, now: Date, limit: number): Promise<NeighborAction[]> {
    // Everything unseen is marked seen; only the newest `limit` are returned for toasts.
    const rows = await this.db<NeighborAction[]>`
      update social.neighbor_actions set seen_at = ${now}
       where host_id = ${hostId} and seen_at is null
      returning id, visitor_id, host_id, kind, recipe_key, servings, coins, host_xp, created_at
    `;
    return [...rows].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime()).slice(-limit);
  }
}
