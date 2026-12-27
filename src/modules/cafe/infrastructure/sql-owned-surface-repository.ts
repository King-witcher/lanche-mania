import { Memo, type Db } from "@/shared/db";
import type { OwnedSurfaceRepository } from "../application/ports";

export class SqlOwnedSurfaceRepository implements OwnedSurfaceRepository {
  private readonly keys = new Memo<string[]>();

  constructor(private readonly db: Db) {}

  async listKeys(playerId: string): Promise<string[]> {
    return this.keys.read(playerId, async () => {
      const rows = await this.db<{ surfaceKey: string }[]>`
        select surface_key from cafe.owned_surfaces
        where player_id = ${playerId}
        order by acquired_at, surface_key`;
      return rows.map((row) => row.surfaceKey);
    });
  }

  async add(playerId: string, surfaceKeys: readonly string[], now: Date): Promise<void> {
    if (surfaceKeys.length === 0) return;
    const values = surfaceKeys.map((surfaceKey) => ({ playerId, surfaceKey, acquiredAt: now }));
    await this.db`
      insert into cafe.owned_surfaces ${this.db(values, "playerId", "surfaceKey", "acquiredAt")}
      on conflict do nothing`;
    this.keys.change(playerId, (known) => [...new Set([...known, ...surfaceKeys])]);
  }
}
