import type { PlayContext } from "../pipeline/context";

/** Modules never read the level themselves: `play` passes it in. */
export async function playerLevel(ctx: PlayContext): Promise<number> {
  return ctx.progression.getLevel(ctx.playerId);
}
