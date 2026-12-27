import { Memo, type Db } from "@/shared/db";
import type { PantryRepository } from "../application/ports";
import type { Pantry } from "../domain/pantry";

export class SqlPantryRepository implements PantryRepository {
  private readonly pantries = new Memo<Pantry>();

  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<Pantry> {
    return this.pantries.read(playerId, async () => {
      const rows = await this.db<{ supplyKey: string; quantity: number }[]>`
        select supply_key, quantity from kitchen.pantry where player_id = ${playerId} and quantity > 0
      `;
      return Object.fromEntries(rows.map(({ supplyKey, quantity }) => [supplyKey, quantity]));
    });
  }

  async save(playerId: string, pantry: Pantry, now: Date): Promise<void> {
    const rows = Object.entries(pantry).map(([supplyKey, quantity]) => ({ playerId, supplyKey, quantity, updatedAt: now }));
    if (rows.length === 0) return;
    await this.db`
      insert into kitchen.pantry ${this.db(rows, "playerId", "supplyKey", "quantity", "updatedAt")}
      on conflict (player_id, supply_key) do update
      set quantity = excluded.quantity, updated_at = excluded.updated_at
      where kitchen.pantry.quantity <> excluded.quantity
    `;
    this.pantries.change(playerId, (known) => {
      const all = Object.entries({ ...known, ...pantry });
      return Object.fromEntries(all.filter(([, quantity]) => quantity > 0));
    });
  }
}
