import type { PlacedItemView } from "@/modules/cafe";
import type { PlayContext } from "../pipeline/context";

/** A stove or counter put in the room joins the kitchen; anything else is only furniture. */
export async function registerIfAppliance({ kitchen, playerId }: PlayContext, { id, kind }: PlacedItemView): Promise<void> {
  if (kind !== "stove" && kind !== "counter") return;
  await kitchen.registerAppliance({ playerId, placedItemId: id, kind });
}
