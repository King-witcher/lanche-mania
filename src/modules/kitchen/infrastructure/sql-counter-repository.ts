import { Memo, type Db } from "@/shared/db";
import type { CounterRepository } from "../application/ports";
import type { Counter } from "../domain/counter";

type CounterRow = {
  placedItemId: string;
  recipeKey: string | null;
  servings: number;
  pricePerServing: number;
  filledAt: Date | null;
  seasoningKey: string | null;
  seasonedServings: number;
};

const toCounter = ({ placedItemId, ...rest }: CounterRow): Counter => ({
  id: placedItemId,
  ...rest,
});

export class SqlCounterRepository implements CounterRepository {
  private readonly counters = new Memo<Counter[]>();

  constructor(private readonly db: Db) {}

  async register(playerId: string, counterId: string): Promise<void> {
    await this.db`
      insert into kitchen.counters (placed_item_id, player_id)
      values (${counterId}, ${playerId})
      on conflict (placed_item_id) do nothing
    `;
    this.counters.forget(playerId);
  }

  async find(playerId: string, counterId: string): Promise<Counter | null> {
    return (await this.listByPlayer(playerId)).find(({ id }) => id === counterId) ?? null;
  }

  async listByPlayer(playerId: string): Promise<Counter[]> {
    return this.counters.read(playerId, async () => {
      const rows = await this.db<CounterRow[]>`
        select placed_item_id, recipe_key, servings, price_per_serving, filled_at, seasoning_key, seasoned_servings
        from kitchen.counters
        where player_id = ${playerId}
        order by placed_item_id
      `;
      return rows.map(toCounter);
    });
  }

  async save(playerId: string, counter: Counter, now: Date): Promise<void> {
    await this.db`
      update kitchen.counters set
        recipe_key = ${counter.recipeKey},
        servings = ${counter.servings},
        price_per_serving = ${counter.pricePerServing},
        filled_at = ${counter.filledAt},
        seasoning_key = ${counter.seasoningKey},
        seasoned_servings = ${counter.seasonedServings},
        updated_at = ${now}
      where player_id = ${playerId} and placed_item_id = ${counter.id}
    `;
    this.counters.forget(playerId);
  }

  async remove(playerId: string, counterId: string): Promise<void> {
    await this.db`
      delete from kitchen.counters where player_id = ${playerId} and placed_item_id = ${counterId}
    `;
    this.counters.forget(playerId);
  }
}
