import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../pipeline/context";

/** Without a café the neighbor never opened the game: there is no mailbox, nor a place in the city. */
export async function ensureHasCafe(ctx: PlayContext, neighborId: string): Promise<void> {
  ensure(await ctx.cafe.hasCafe(neighborId), SocialError.neighborNotFound);
}
