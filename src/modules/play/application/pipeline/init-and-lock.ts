import type { PlayContext } from "./context";
import { ensurePlayerInitialized } from "./ensure-player-initialized";

/**
 * How every transaction that writes to a café starts. The order is what avoids
 * deadlocks: first the player's own rows are created, if missing, then the cafés
 * are locked, always in player-id order, so two neighbors acting at each other's
 * café queue instead of waiting for one another. `host`: the other café the action
 * changes; it must exist already.
 */
export async function initAndLock(player: PlayContext, host?: PlayContext): Promise<void> {
  await ensurePlayerInitialized(player);
  const cafes = host ? [player, host].sort((a, b) => (a.playerId < b.playerId ? -1 : 1)) : [player];
  for (const { cafe, playerId } of cafes) await cafe.lockCafe(playerId);
}
