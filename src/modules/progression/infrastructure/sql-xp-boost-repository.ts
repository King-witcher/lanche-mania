import { Memo, type Db } from "@/shared/db";
import type { XpBoostRepository } from "../application/ports";
import type { XpBoostState } from "../domain/xp-boost";

export class SqlXpBoostRepository implements XpBoostRepository {
  private readonly boosts = new Memo<XpBoostState>();

  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<XpBoostState> {
    return this.boosts.read(playerId, async () => {
      const [row] = await this.db<XpBoostState[]>`
        select servings_left, bought_at from progression.xp_boosts where player_id = ${playerId}
      `;
      return row ?? { servingsLeft: 0, boughtAt: null };
    });
  }

  async save(playerId: string, { servingsLeft, boughtAt }: { servingsLeft: number; boughtAt: Date }): Promise<void> {
    await this.db`
      insert into progression.xp_boosts (player_id, servings_left, bought_at)
      values (${playerId}, ${servingsLeft}, ${boughtAt})
      on conflict (player_id) do update
         set servings_left = excluded.servings_left, bought_at = excluded.bought_at
    `;
    this.boosts.set(playerId, { servingsLeft, boughtAt });
  }

  async saveLeft(playerId: string, servingsLeft: number): Promise<void> {
    await this.db`
      update progression.xp_boosts set servings_left = ${servingsLeft} where player_id = ${playerId}
    `;
    this.boosts.change(playerId, (known) => ({ ...known, servingsLeft }));
  }
}
