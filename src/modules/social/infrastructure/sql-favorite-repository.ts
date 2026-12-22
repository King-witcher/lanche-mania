import type { Db } from "@/shared/db";
import type { FavoriteRepository } from "../application/ports";

export class SqlFavoriteRepository implements FavoriteRepository {
  constructor(private readonly db: Db) {}

  async listByPlayer(playerId: string): Promise<string[]> {
    const rows = await this.db<{ neighborId: string }[]>`
      select neighbor_id from social.favorites where player_id = ${playerId}
    `;
    return rows.map((r) => r.neighborId);
  }

  async add(playerId: string, neighborId: string, now: Date): Promise<void> {
    await this.db`
      insert into social.favorites (player_id, neighbor_id, created_at)
      values (${playerId}, ${neighborId}, ${now})
      on conflict (player_id, neighbor_id) do nothing
    `;
  }

  async remove(playerId: string, neighborId: string): Promise<void> {
    await this.db`
      delete from social.favorites where player_id = ${playerId} and neighbor_id = ${neighborId}
    `;
  }
}
