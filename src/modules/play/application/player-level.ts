import type { PlayContext } from "./context";

/** Modules never read the level themselves: `play` passes it in. */
export async function playerLevel(ctx: PlayContext): Promise<number> {
  return (await ctx.progression.getProgressView(ctx.playerId)).level;
}
