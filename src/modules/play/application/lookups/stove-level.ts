import type { StoveLevel } from "@/modules/catalog";
import { stoveLevelIn } from "../../domain/stove-level";
import type { PlayContext } from "../pipeline/context";

export async function stoveLevelOf({ cafe, playerId }: PlayContext, stoveId: string): Promise<StoveLevel> {
  return stoveLevelIn(await cafe.getRoomView(playerId), stoveId);
}
