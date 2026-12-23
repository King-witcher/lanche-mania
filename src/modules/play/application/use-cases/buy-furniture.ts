import { findFurniture, shopKeyOf, type Rotation } from "@/modules/catalog";
import type { ProgressEvent } from "@/modules/progression";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import { recordProgress } from "../record-progress";
import { registerIfAppliance } from "../register-if-appliance";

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
  await registerIfAppliance(ctx, placed);

  const events: ProgressEvent[] = [
    { type: "furniture_bought", kind: furniture.kind, count: 1 },
    { type: "item_bought", itemKey: shopKeyOf(furniture.key) },
  ];
  if (furniture.kind === "decor" || furniture.kind === "wall_decor") events.push({ type: "decor_placed", count: 1 });
  await recordProgress(ctx, events);
}
