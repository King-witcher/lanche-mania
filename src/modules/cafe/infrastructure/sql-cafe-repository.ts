import { Memo, type Db } from "@/shared/db";
import type { AppliedSurfaces } from "../domain";
import type { CafeRecord, CafeRepository, NewCafe } from "../application/ports";

export class SqlCafeRepository implements CafeRepository {
  private readonly cafes = new Memo<CafeRecord | null>();

  constructor(private readonly db: Db) {}

  async insertIfMissing(cafe: NewCafe, now: Date): Promise<boolean> {
    const rows = await this.db`
      insert into cafe.cafes (player_id, expansion_tier, floor_key, wall_key, door_key, created_at, updated_at)
      values (${cafe.playerId}, ${cafe.expansionTier}, ${cafe.floorKey}, ${cafe.wallKey}, ${cafe.doorKey}, ${now}, ${now})
      on conflict (player_id) do nothing
      returning player_id`;
    return rows.length > 0;
  }

  async exists(playerId: string): Promise<boolean> {
    const rows = await this.db`select 1 from cafe.cafes where player_id = ${playerId}`;
    return rows.length > 0;
  }

  async find(playerId: string): Promise<CafeRecord | null> {
    return this.cafes.read(playerId, async () => {
      const [row] = await this.db<CafeRecord[]>`
        select player_id, expansion_tier, comfort_level, floor_key, wall_key, door_key, name
        from cafe.cafes
        where player_id = ${playerId}`;
      return row ?? null;
    });
  }

  async lock(playerId: string): Promise<CafeRecord | null> {
    const [row] = await this.db<CafeRecord[]>`
      select player_id, expansion_tier, comfort_level, floor_key, wall_key, door_key, name
      from cafe.cafes
      where player_id = ${playerId}
      for update`;
    this.cafes.set(playerId, row ?? null);
    return row ?? null;
  }

  async updateTier(playerId: string, tier: number, now: Date): Promise<void> {
    await this.db`
      update cafe.cafes set expansion_tier = ${tier}, updated_at = ${now}
      where player_id = ${playerId}`;
    this.remember(playerId, { expansionTier: tier });
  }

  async updateComfort(playerId: string, level: number, now: Date): Promise<void> {
    await this.db`
      update cafe.cafes set comfort_level = ${level}, updated_at = ${now}
      where player_id = ${playerId}`;
    this.remember(playerId, { comfortLevel: level });
  }

  async updateSurfaces(playerId: string, surfaces: AppliedSurfaces, now: Date): Promise<void> {
    await this.db`
      update cafe.cafes
      set floor_key = ${surfaces.floorKey}, wall_key = ${surfaces.wallKey}, door_key = ${surfaces.doorKey}, updated_at = ${now}
      where player_id = ${playerId}`;
    this.remember(playerId, { ...surfaces });
  }

  async updateName(playerId: string, name: string | null, now: Date): Promise<void> {
    await this.db`
      update cafe.cafes set name = ${name}, updated_at = ${now}
      where player_id = ${playerId}`;
    this.remember(playerId, { name });
  }

  async listNames(playerIds: readonly string[]): Promise<{ playerId: string; name: string }[]> {
    if (playerIds.length === 0) return [];
    return this.db<{ playerId: string; name: string }[]>`
      select player_id, name from cafe.cafes
      where player_id = any(${playerIds as string[]}::uuid[]) and name is not null`;
  }

  async touch(playerId: string, now: Date): Promise<void> {
    await this.db`update cafe.cafes set updated_at = ${now} where player_id = ${playerId}`;
  }

  private remember(playerId: string, written: Partial<CafeRecord>): void {
    this.cafes.change(playerId, (cafe) => cafe && { ...cafe, ...written });
  }
}
