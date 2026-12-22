import type { Db } from "@/shared/db";
import type { CounterRepository } from "../application/ports";
import type { Counter } from "../domain/counter";

type CounterRow = {
  placedItemId: string;
  recipeKey: string | null;
  servings: number;
  pricePerServing: number;
  filledAt: Date | null;
};

const toCounter = ({ placedItemId, ...rest }: CounterRow): Counter => ({
  id: placedItemId,
  ...rest,
});

export class SqlCounterRepository implements CounterRepository {
  constructor(private readonly db: Db) {}

  async register(playerId: string, counterId: string): Promise<void> {
    await this.db`
      insert into kitchen.counters (placed_item_id, player_id)
      values (${counterId}, ${playerId})
      on conflict (placed_item_id) do nothing
    `;
  }

  async find(playerId: string, counterId: string): Promise<Counter | null> {
    const [row] = await this.db<CounterRow[]>`
      select placed_item_id, recipe_key, servings, price_per_serving, filled_at
      from kitchen.counters
      where player_id = ${playerId} and placed_item_id = ${counterId}
    `;
    return row ? toCounter(row) : null;
  }

  async listByPlayer(playerId: string): Promise<Counter[]> {
    const rows = await this.db<CounterRow[]>`
      select placed_item_id, recipe_key, servings, price_per_serving, filled_at
      from kitchen.counters
      where player_id = ${playerId}
      order by placed_item_id
    `;
    return rows.map(toCounter);
  }

  async save(playerId: string, counter: Counter, now: Date): Promise<void> {
    await this.db`
      update kitchen.counters set
        recipe_key = ${counter.recipeKey},
        servings = ${counter.servings},
        price_per_serving = ${counter.pricePerServing},
        filled_at = ${counter.filledAt},
        updated_at = ${now}
      where player_id = ${playerId} and placed_item_id = ${counter.id}
    `;
  }

  async remove(playerId: string, counterId: string): Promise<void> {
    await this.db`
      delete from kitchen.counters where player_id = ${playerId} and placed_item_id = ${counterId}
    `;
  }
}
