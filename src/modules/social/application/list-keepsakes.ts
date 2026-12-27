import type { SocialDeps } from "./ports";
import type { KeepsakeView } from "./views";

/** Who gave the player each piece they unwrapped, whether or not it is in the room now. */
export async function listKeepsakes({ gifts }: Pick<SocialDeps, "gifts">, playerId: string): Promise<KeepsakeView[]> {
  const byKey = new Map<string, KeepsakeView>();
  for (const { furnitureKey, senderId, signature, pieceName } of await gifts.listGivers(playerId)) {
    const keepsake = byKey.get(furnitureKey) ?? { furnitureKey, senderIds: [], signature: null, name: null };
    byKey.set(furnitureKey, {
      ...keepsake,
      senderIds: senderId ? [...keepsake.senderIds, senderId] : keepsake.senderIds,
      signature: keepsake.signature ?? signature,
      name: keepsake.name ?? pieceName,
    });
  }
  return [...byKey.values()];
}
