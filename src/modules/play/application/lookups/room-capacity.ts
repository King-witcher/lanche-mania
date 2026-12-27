import { maxChairsFor } from "../../domain/room-capacity";
import type { PlayContext } from "../pipeline/context";

export async function maxChairsOf(ctx: PlayContext): Promise<number> {
  const { waiters } = await ctx.dining.getDiningView(ctx.playerId);
  return maxChairsFor(waiters.length);
}
