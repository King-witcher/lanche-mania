import { Memo, type Db } from "@/shared/db";
import type { Waiter, WaiterRepository } from "../application/ports";

export class SqlWaiterRepository implements WaiterRepository {
  private readonly waiters = new Memo<Waiter[]>();

  constructor(private readonly db: Db) {}

  async listByPlayer(playerId: string): Promise<Waiter[]> {
    return this.waiters.read(
      playerId,
      async () => this.db<Waiter[]>`
        select id, name, hired_at
        from dining.waiters
        where player_id = ${playerId}
        order by hired_at, id
      `,
    );
  }

  async countByPlayer(playerId: string): Promise<number> {
    return (await this.listByPlayer(playerId)).length;
  }

  async add(input: { playerId: string; name: string; hiredAt: Date }): Promise<Waiter> {
    const [waiter] = await this.db<Waiter[]>`
      insert into dining.waiters (player_id, name, hired_at)
      values (${input.playerId}, ${input.name}, ${input.hiredAt})
      returning id, name, hired_at
    `;
    this.waiters.forget(input.playerId);
    return waiter;
  }
}
