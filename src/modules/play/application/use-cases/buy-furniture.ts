import { findFurniture, type Rotation } from "@/modules/catalog";
import type { ProgressEvent } from "@/modules/progression";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";

export type BuyFurnitureArgs = { furnitureKey: string; x: number; y: number; rotation: Rotation };

/** Pays for a piece of furniture and places it; stoves/counters join the kitchen. */
export async function buyFurniture(ctx: PlayContext, args: BuyFurnitureArgs): Promise<void> {
  const { playerId, now } = ctx;
  const furniture = findFurniture(args.furnitureKey);
  ensure(furniture, "cafe.unknown_furniture", { furnitureKey: args.furnitureKey });
  const level = await playerLevel(ctx);

  await ctx.economy.debit({
    playerId,
    currency: furniture.price.currency,
    amount: furniture.price.amount,
    reason: "furniture_purchase",
    ref: furniture.key,
    now,
  });
  const placed = await ctx.cafe.placeItem({ playerId, ...args, playerLevel: level, now });
  if (placed.kind === "stove" || placed.kind === "counter") {
    await ctx.kitchen.registerAppliance({ playerId, placedItemId: placed.id, kind: placed.kind });
  }

  const events: ProgressEvent[] = [{ type: "furniture_bought", kind: furniture.kind, count: 1 }];
  if (furniture.kind === "decor" || furniture.kind === "wall_decor") events.push({ type: "decor_placed", count: 1 });
  await recordProgress(ctx, events);
}
