import { findFurniture, shopKeyOf, type Rotation } from "@/modules/catalog";
import type { ProgressEvent } from "@/modules/progression";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../../pipeline/context";
import { maxChairsOf } from "../../lookups/room-capacity";
import { playerLevel } from "../../lookups/player-level";
import { recordProgress } from "../../effects/record-progress";
import { registerIfAppliance } from "../../effects/register-if-appliance";

export type BuyFurnitureArgs = { furnitureKey: string; x: number; y: number; rotation: Rotation; replacesId?: string };

/**
 * Pays for a piece of furniture and places it; stoves/counters join the kitchen.
 * Dropped on another chair or table (`replacesId`), it takes that place and the old one goes to the chest.
 */
export async function buyFurniture(ctx: PlayContext, args: BuyFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const furniture = findFurniture(args.furnitureKey);
  ensure(furniture, "cafe.unknown_furniture", { furnitureKey: args.furnitureKey });
  const level = await playerLevel(ctx);

  await ctx.economy.debit({
    playerId,
    ...furniture.price,
    reason: "furniture_purchase",
    ref: furniture.key,
    now,
  });
  const placed = await ctx.cafe.placeItem({ playerId, ...args, playerLevel: level, maxChairs: await maxChairsOf(ctx), now });
  await registerIfAppliance(ctx, placed);

  const events: ProgressEvent[] = [
    { type: "furniture_bought", kind: furniture.kind, count: 1 },
    { type: "item_bought", itemKey: shopKeyOf(furniture.key) },
  ];
  if (furniture.kind === "decor" || furniture.kind === "wall_decor") events.push({ type: "decor_placed", count: 1 });
  await recordProgress(ctx, events);
}
