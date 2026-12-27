import type { PlayContext } from "../../pipeline/context";
import { recordProgress } from "../../effects/record-progress";
import type { StoveArgs } from "./stove-args";

export type ApplyPotionArgs = StoveArgs & { potionKey: string };

/** Takes time off a dish that is cooking, with a potion already bought. */
export async function applyPotion(ctx: PlayContext, { stoveId, potionKey }: ApplyPotionArgs): Promise<void> {
  const { kitchen, playerId, now } = ctx;
  await kitchen.applyPotion({ playerId, stoveId, potionKey, now });
  await recordProgress(ctx, [{ type: "potion_used", count: 1 }]);
}
