import { Memo, type Db } from "@/shared/db";
import { isRotation, type PlacedItem, type PlacementCandidate } from "../domain";
import type { PlacedItemRepository } from "../application/ports";

type PlacedItemRow = { id: string; furnitureKey: string; x: number; y: number; rotation: number };

function toPlacedItem(row: PlacedItemRow): PlacedItem {
  // The column has a check constraint, so this only guards against drift.
  if (!isRotation(row.rotation)) throw new Error(`Invalid rotation ${row.rotation} on item ${row.id}`);
  return { id: row.id, furnitureKey: row.furnitureKey, x: row.x, y: row.y, rotation: row.rotation };
}

export class SqlPlacedItemRepository implements PlacedItemRepository {
  private readonly items = new Memo<PlacedItem[]>();

  constructor(private readonly db: Db) {}

  async listByPlayer(playerId: string): Promise<PlacedItem[]> {
    return this.items.read(playerId, async () => {
      const rows = await this.db<PlacedItemRow[]>`
        select id, furniture_key, x, y, rotation
        from cafe.placed_items
        where player_id = ${playerId}
        order by placed_at, id`;
      return rows.map(toPlacedItem);
    });
  }

  async findById(playerId: string, itemId: string): Promise<PlacedItem | null> {
    return (await this.listByPlayer(playerId)).find((item) => item.id === itemId) ?? null;
  }

  async insertMany(
    playerId: string,
    items: readonly PlacementCandidate[],
    now: Date,
  ): Promise<PlacedItem[]> {
    if (items.length === 0) return [];
    const values = items.map((item) => ({
      playerId,
      furnitureKey: item.furnitureKey,
      x: item.x,
      y: item.y,
      rotation: item.rotation,
      placedAt: now,
    }));
    const rows = await this.db<PlacedItemRow[]>`
      insert into cafe.placed_items ${this.db(values, "playerId", "furnitureKey", "x", "y", "rotation", "placedAt")}
      returning id, furniture_key, x, y, rotation`;
    const placed = rows.map(toPlacedItem);
    this.items.change(playerId, (known) => [...known, ...placed]);
    return placed;
  }

  async update(playerId: string, item: PlacedItem): Promise<void> {
    await this.db`
      update cafe.placed_items
      set furniture_key = ${item.furnitureKey}, x = ${item.x}, y = ${item.y}, rotation = ${item.rotation}
      where player_id = ${playerId} and id = ${item.id}`;
    this.items.change(playerId, (known) => known.map((old) => (old.id === item.id ? item : old)));
  }

  async changeFurniture(playerId: string, itemIds: readonly string[], furnitureKey: string): Promise<void> {
    await this.db`
      update cafe.placed_items
      set furniture_key = ${furnitureKey}
      where player_id = ${playerId} and id = any(${itemIds as string[]}::uuid[])`;
    this.items.change(playerId, (known) => known.map((item) => (itemIds.includes(item.id) ? { ...item, furnitureKey } : item)));
  }

  async delete(playerId: string, itemId: string): Promise<void> {
    await this.db`delete from cafe.placed_items where player_id = ${playerId} and id = ${itemId}`;
    this.items.change(playerId, (known) => known.filter(({ id }) => id !== itemId));
  }
}
