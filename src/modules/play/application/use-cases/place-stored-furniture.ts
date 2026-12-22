import type { Rotation } from "@/modules/catalog";
import type { PlayContext } from "../context";

export type PlaceStoredFurnitureArgs = { furnitureKey: string; x: number; y: number; rotation: Rotation };

/**
 * Puts a piece from the chest back in the room, for free. It is not a purchase
 * nor new decor, so it does not count for missions.
 */
export async function placeStoredFurniture(ctx: PlayContext, args: PlaceStoredFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const placed = await ctx.cafe.placeStoredItem({ playerId, ...args, now });
  if (placed.kind === "stove" || placed.kind === "counter") {
    await ctx.kitchen.registerAppliance({ playerId, placedItemId: placed.id, kind: placed.kind });
  }
}
