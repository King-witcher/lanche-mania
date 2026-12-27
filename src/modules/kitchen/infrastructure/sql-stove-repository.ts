import { Memo, type Db } from "@/shared/db";
import type { StoveRepository } from "../application/ports";
import { withNew } from "./with-new";
import { emptyStove, type Stove } from "../domain/stove";

type StoveRow = {
  placedItemId: string;
  recipeKey: string | null;
  cookingStartedAt: Date | null;
  readyAt: Date | null;
  spoilsAt: Date | null;
  potionKey: string | null;
};

const toStove = ({ placedItemId, ...rest }: StoveRow): Stove => ({ id: placedItemId, ...rest });

export class SqlStoveRepository implements StoveRepository {
  private readonly stoves = new Memo<Stove[]>();

  constructor(private readonly db: Db) {}

  async register(playerId: string, stoveId: string): Promise<void> {
    await this.db`
      insert into kitchen.stoves (placed_item_id, player_id)
      values (${stoveId}, ${playerId})
      on conflict (placed_item_id) do nothing
    `;
    this.stoves.change(playerId, (known) => withNew(known, emptyStove(stoveId)));
  }

  async find(playerId: string, stoveId: string): Promise<Stove | null> {
    return (await this.listByPlayer(playerId)).find(({ id }) => id === stoveId) ?? null;
  }

  async listByPlayer(playerId: string): Promise<Stove[]> {
    return this.stoves.read(playerId, async () => {
      const rows = await this.db<StoveRow[]>`
        select placed_item_id, recipe_key, cooking_started_at, ready_at, spoils_at, potion_key
        from kitchen.stoves
        where player_id = ${playerId}
        order by placed_item_id
      `;
      return rows.map(toStove);
    });
  }

  async save(playerId: string, stove: Stove, now: Date): Promise<void> {
    await this.db`
      update kitchen.stoves set
        recipe_key = ${stove.recipeKey},
        cooking_started_at = ${stove.cookingStartedAt},
        ready_at = ${stove.readyAt},
        spoils_at = ${stove.spoilsAt},
        potion_key = ${stove.potionKey},
        updated_at = ${now}
      where player_id = ${playerId} and placed_item_id = ${stove.id}
    `;
    this.stoves.change(playerId, (known) => known.map((old) => (old.id === stove.id ? stove : old)));
  }

  async remove(playerId: string, stoveId: string): Promise<void> {
    await this.db`
      delete from kitchen.stoves where player_id = ${playerId} and placed_item_id = ${stoveId}
    `;
    this.stoves.change(playerId, (known) => known.filter(({ id }) => id !== stoveId));
  }
}
