import { Memo, type Db } from "@/shared/db";
import type { PlayerLevel, ProgressRepository } from "../application/ports";
import type { XpState } from "../domain/levels";

export class SqlProgressRepository implements ProgressRepository {
  private readonly xp = new Memo<XpState | null>();

  constructor(private readonly db: Db) {}

  async createIfMissing(playerId: string, now: Date): Promise<void> {
    await this.db`
      insert into progression.player_progress (player_id, updated_at)
      values (${playerId}, ${now})
      on conflict (player_id) do nothing
    `;
  }

  async find(playerId: string): Promise<XpState | null> {
    return this.xp.read(playerId, async () => {
      const [row] = await this.db<XpState[]>`
        select total_xp as xp, level from progression.player_progress where player_id = ${playerId}
      `;
      return row ?? null;
    });
  }

  async listLevels(playerIds: readonly string[]): Promise<PlayerLevel[]> {
    if (playerIds.length === 0) return [];
    return this.db<PlayerLevel[]>`
      select player_id, level from progression.player_progress
       where player_id = any(${playerIds as string[]}::uuid[])
    `;
  }

  async save(playerId: string, { xp, level }: XpState, now: Date): Promise<void> {
    await this.db`
      update progression.player_progress
         set total_xp = ${xp}, level = ${level}, updated_at = ${now}
       where player_id = ${playerId}
    `;
    this.xp.set(playerId, { xp, level });
  }
}
