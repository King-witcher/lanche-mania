import type { SocialDeps } from "./ports";
import type { KeepsakeView } from "./views";

/** Who gave the player each keepsake they opened, whether or not it is in the room now. */
export async function listKeepsakes({ gifts }: Pick<SocialDeps, "gifts">, playerId: string): Promise<KeepsakeView[]> {
  const byKey = new Map<string, string[]>();
  for (const { furnitureKey, senderId } of await gifts.listGivers(playerId)) {
    byKey.set(furnitureKey, [...(byKey.get(furnitureKey) ?? []), senderId]);
  }
  return [...byKey].map(([furnitureKey, senderIds]) => ({ furnitureKey, senderIds }));
}
