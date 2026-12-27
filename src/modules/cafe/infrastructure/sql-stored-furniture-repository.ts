import { Memo, type Db } from "@/shared/db";
import type { StoredFurniture } from "../domain";
import type { StoredFurnitureRepository } from "../application/ports";

export class SqlStoredFurnitureRepository implements StoredFurnitureRepository {
  private readonly stored = new Memo<StoredFurniture[]>();

  constructor(private readonly db: Db) {}

  async listByPlayer(playerId: string): Promise<StoredFurniture[]> {
    return this.stored.read(playerId, async () => {
      const rows = await this.db<StoredFurniture[]>`
        select furniture_key, quantity
        from cafe.stored_furniture
        where player_id = ${playerId} and quantity > 0
        order by furniture_key`;
      return rows.map(({ furnitureKey, quantity }) => ({ furnitureKey, quantity }));
    });
  }

  async addOne(playerId: string, furnitureKey: string): Promise<void> {
    await this.db`
      insert into cafe.stored_furniture (player_id, furniture_key, quantity)
      values (${playerId}, ${furnitureKey}, 1)
      on conflict (player_id, furniture_key)
      do update set quantity = cafe.stored_furniture.quantity + 1`;
    this.stored.forget(playerId);
  }

  async takeOne(playerId: string, furnitureKey: string): Promise<boolean> {
    const rows = await this.db`
      update cafe.stored_furniture
      set quantity = quantity - 1
      where player_id = ${playerId} and furniture_key = ${furnitureKey} and quantity > 0
      returning quantity`;
    if (rows.length > 0) this.rememberTaken(playerId, furnitureKey, 1);
    return rows.length > 0;
  }

  async takeMany(playerId: string, furnitureKey: string, { count, inChest }: { count: number; inChest: number }): Promise<boolean> {
    const rows = await this.db`
      update cafe.stored_furniture
      set quantity = quantity - ${count}
      where player_id = ${playerId} and furniture_key = ${furnitureKey}
        and quantity = ${inChest} and quantity >= ${count}
      returning quantity`;
    if (rows.length > 0) this.rememberTaken(playerId, furnitureKey, count);
    return rows.length > 0;
  }

  private rememberTaken(playerId: string, furnitureKey: string, count: number): void {
    this.stored.change(playerId, (chest) =>
      chest
        .map((piece) => (piece.furnitureKey === furnitureKey ? { ...piece, quantity: piece.quantity - count } : piece))
        .filter(({ quantity }) => quantity > 0),
    );
  }
}
