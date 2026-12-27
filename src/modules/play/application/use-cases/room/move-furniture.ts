import type { Rotation } from "@/modules/catalog";
import type { PlayContext } from "../../pipeline/context";
import { recordProgress } from "../../effects/record-progress";

export type MoveFurnitureArgs = { itemId: string; x: number; y: number; rotation: Rotation };

/** Moves and/or rotates a placed item. Free. A chair put right may be the seat a mission waits for. */
export async function moveFurniture(ctx: PlayContext, args: MoveFurnitureArgs): Promise<void> {
  await ctx.cafe.moveItem({ playerId: ctx.playerId, ...args, now: ctx.now });
  await recordProgress(ctx);
}
