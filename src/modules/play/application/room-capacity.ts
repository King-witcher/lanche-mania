import { seatsForWaiters } from "@/modules/dining/client";
import type { PlayContext } from "./context";

/**
 * How many chairs a room takes (GDD §8): the ones this team looks after and as
 * many again as one more waiter would, to complete a table or get ready to hire.
 */
export const maxChairsFor = (waiters: number): number => seatsForWaiters(waiters + 1);

export async function maxChairsOf(ctx: PlayContext): Promise<number> {
  const { waiters } = await ctx.dining.getDiningView(ctx.playerId);
  return maxChairsFor(waiters.length);
}
