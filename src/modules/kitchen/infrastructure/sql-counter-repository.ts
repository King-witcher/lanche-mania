import { Memo, type Db } from "@/shared/db";
import type { CounterRepository } from "../application/ports";
import { emptyCounter, type Counter } from "../domain/counter";
import { withNew } from "./with-new";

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
    this.counters.change(playerId, (known) => withNew(known, emptyCounter(counterId)));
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

  /** One update for all of them: after an absence, every counter of the café changes at once. */
  async save(playerId: string, counters: readonly Counter[], now: Date): Promise<void> {
    if (counters.length === 0) return;
    await this.db`
      update kitchen.counters as c set
        recipe_key = written.recipe_key,
        servings = written.servings,
        price_per_serving = written.price_per_serving,
        filled_at = written.filled_at,
        seasoning_key = written.seasoning_key,
        seasoned_servings = written.seasoned_servings,
        updated_at = ${now}
      from unnest(
        ${counters.map(({ id }) => id)}::uuid[],
        ${counters.map(({ recipeKey }) => recipeKey)}::text[],
        ${counters.map(({ servings }) => servings)}::integer[],
        ${counters.map(({ pricePerServing }) => pricePerServing)}::integer[],
        ${counters.map(({ filledAt }) => filledAt)}::timestamptz[],
        ${counters.map(({ seasoningKey }) => seasoningKey)}::text[],
        ${counters.map(({ seasonedServings }) => seasonedServings)}::integer[]
      ) as written (placed_item_id, recipe_key, servings, price_per_serving, filled_at, seasoning_key, seasoned_servings)
      where c.player_id = ${playerId} and c.placed_item_id = written.placed_item_id
    `;
    const saved = new Map(counters.map((counter) => [counter.id, counter]));
    this.counters.change(playerId, (known) => known.map((old) => saved.get(old.id) ?? old));
  }

  async remove(playerId: string, counterId: string): Promise<void> {
    await this.db`
      delete from kitchen.counters where player_id = ${playerId} and placed_item_id = ${counterId}
    `;
    this.counters.change(playerId, (known) => known.filter(({ id }) => id !== counterId));
  }
}
