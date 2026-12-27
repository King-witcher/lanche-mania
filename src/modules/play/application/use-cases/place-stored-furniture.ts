import type { Rotation } from "@/modules/catalog";
import type { PlayContext } from "../context";
import { maxChairsOf } from "../room-capacity";
import { recordProgress } from "../record-progress";
import { registerIfAppliance } from "../register-if-appliance";

export type PlaceStoredFurnitureArgs = { furnitureKey: string; x: number; y: number; rotation: Rotation; replacesId?: string };

/**
 * Puts a piece from the chest back in the room, for free. It is not a purchase
 * nor new decor for missions; only the seats it brings count. Dropped on another
 * chair or table (`replacesId`), the two trade places.
 */
export async function placeStoredFurniture(ctx: PlayContext, args: PlaceStoredFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const placed = await ctx.cafe.placeStoredItem({ playerId, ...args, maxChairs: await maxChairsOf(ctx), now });
  await registerIfAppliance(ctx, placed);
  await recordProgress(ctx);
}
