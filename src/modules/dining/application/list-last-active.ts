import type { DiningDeps, LastActive } from "./ports";

/** When each player's hall was last brought up to date: about when they last played. */
export async function listLastActive({ states }: DiningDeps, playerIds: readonly string[]): Promise<LastActive[]> {
  return states.listLastActive(playerIds);
}
