import type { PlayContext } from "../context";
import { playerLevel } from "../player-level";
import type { StoveArgs } from "./complete-prep-step";

export type UpgradeStoveArgs = StoveArgs & { toLevel: number };

/** Improves a stove to its next level (GDD §4), even with a dish on it. */
export async function upgradeStove(ctx: PlayContext, { stoveId, toLevel }: UpgradeStoveArgs): Promise<void> {
  const { playerId, now } = ctx;
  const level = await playerLevel(ctx);
  const { item, price } = await ctx.cafe.upgradeStove({ playerId, itemId: stoveId, toLevel, playerLevel: level, now });
  await ctx.economy.debit({ playerId, ...price, reason: "stove_upgrade", ref: item.furnitureKey, now });
}
