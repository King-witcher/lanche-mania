import { findFurniture, type StoveLevel } from "@/modules/catalog";
import type { CafeView } from "@/modules/cafe/client";
import type { PlayContext } from "./context";

/** The kitchen does not know which piece a stove is: its level comes from the room. Pure and client-safe. */
export function stoveLevelIn({ items }: Pick<CafeView, "items">, stoveId: string): StoveLevel {
  const item = items.find(({ id }) => id === stoveId);
  return (item && findFurniture(item.furnitureKey)?.stove?.level) ?? 0;
}

export async function stoveLevelOf({ cafe, playerId, now }: PlayContext, stoveId: string): Promise<StoveLevel> {
  return stoveLevelIn(await cafe.getCafeView(playerId, now), stoveId);
}
