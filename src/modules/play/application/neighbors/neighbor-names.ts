import type { PlayContext } from "../pipeline/context";

/** Tells the name of each of these players, for a notice. */
export async function neighborNames(ctx: PlayContext, playerIds: readonly string[]): Promise<(playerId: string) => string> {
  const users = await ctx.identity.listUsersByIds([...new Set(playerIds)]);
  const names = new Map(users.map(({ id, displayName }) => [id, displayName]));
  return (playerId) => names.get(playerId) ?? "Um vizinho";
}
