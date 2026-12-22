import type { Db } from "@/shared/db";
import type { StoveRepository } from "../application/ports";
import type { Stove } from "../domain/stove";

type StoveRow = {
  placedItemId: string;
  recipeKey: string | null;
  prepStepsDone: number;
  cookingStartedAt: Date | null;
  readyAt: Date | null;
  spoilsAt: Date | null;
};

const toStove = ({ placedItemId, ...rest }: StoveRow): Stove => ({ id: placedItemId, ...rest });

export class SqlStoveRepository implements StoveRepository {
  constructor(private readonly db: Db) {}

  async register(playerId: string, stoveId: string): Promise<void> {
    await this.db`
      insert into kitchen.stoves (placed_item_id, player_id)
      values (${stoveId}, ${playerId})
      on conflict (placed_item_id) do nothing
    `;
  }

  async find(playerId: string, stoveId: string): Promise<Stove | null> {
    const [row] = await this.db<StoveRow[]>`
      select placed_item_id, recipe_key, prep_steps_done, cooking_started_at, ready_at, spoils_at
      from kitchen.stoves
      where player_id = ${playerId} and placed_item_id = ${stoveId}
    `;
    return row ? toStove(row) : null;
  }

  async listByPlayer(playerId: string): Promise<Stove[]> {
    const rows = await this.db<StoveRow[]>`
      select placed_item_id, recipe_key, prep_steps_done, cooking_started_at, ready_at, spoils_at
      from kitchen.stoves
      where player_id = ${playerId}
      order by placed_item_id
    `;
    return rows.map(toStove);
  }

  async save(playerId: string, stove: Stove, now: Date): Promise<void> {
    await this.db`
      update kitchen.stoves set
        recipe_key = ${stove.recipeKey},
        prep_steps_done = ${stove.prepStepsDone},
        cooking_started_at = ${stove.cookingStartedAt},
        ready_at = ${stove.readyAt},
        spoils_at = ${stove.spoilsAt},
        updated_at = ${now}
      where player_id = ${playerId} and placed_item_id = ${stove.id}
    `;
  }

  async remove(playerId: string, stoveId: string): Promise<void> {
    await this.db`
      delete from kitchen.stoves where player_id = ${playerId} and placed_item_id = ${stoveId}
    `;
  }
}
