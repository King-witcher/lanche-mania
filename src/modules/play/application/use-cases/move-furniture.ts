import type { Rotation } from "@/modules/catalog";
import type { PlayContext } from "../context";

export type MoveFurnitureArgs = { itemId: string; x: number; y: number; rotation: Rotation };

/** Moves and/or rotates a placed item. Free. */
export async function moveFurniture(ctx: PlayContext, args: MoveFurnitureArgs): Promise<void> {
  await ctx.cafe.moveItem({ playerId: ctx.playerId, ...args, now: ctx.now });
}
