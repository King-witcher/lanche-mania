import type { PlayContext } from "../context";

export type PaintFurnitureArgs = { itemIds: string[]; furnitureKey: string };

/** Changes the color of placed pieces. Free. */
export async function paintFurniture(ctx: PlayContext, { itemIds, furnitureKey }: PaintFurnitureArgs): Promise<void> {
  await ctx.cafe.paintItems({ playerId: ctx.playerId, itemIds, toKey: furnitureKey, now: ctx.now });
}
