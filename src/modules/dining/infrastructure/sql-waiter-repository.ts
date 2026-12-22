import type { Db } from "@/shared/db";
import type { Waiter, WaiterRepository } from "../application/ports";

export class SqlWaiterRepository implements WaiterRepository {
  constructor(private readonly db: Db) {}

  async listByPlayer(playerId: string): Promise<Waiter[]> {
    return this.db<Waiter[]>`
      select id, name, hired_at
      from dining.waiters
      where player_id = ${playerId}
      order by hired_at, id
    `;
  }

  async countByPlayer(playerId: string): Promise<number> {
    const [row] = await this.db<{ count: number }[]>`
      select count(*)::int as count from dining.waiters where player_id = ${playerId}
    `;
    return row.count;
  }

  async add(input: { playerId: string; name: string; hiredAt: Date }): Promise<Waiter> {
    const [waiter] = await this.db<Waiter[]>`
      insert into dining.waiters (player_id, name, hired_at)
      values (${input.playerId}, ${input.name}, ${input.hiredAt})
      returning id, name, hired_at
    `;
    return waiter;
  }
}
