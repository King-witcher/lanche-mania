import type { PlayContext } from "../../pipeline/context";
import { recordProgress } from "../../effects/record-progress";

export type SeasonCounterArgs = {
  counterId: string;
  seasoningKey: string;
  /** At most this many servings; null for the whole counter. */
  servings: number | null;
};

/** Seasons the dish on a counter (GDD §4), with what is left in the player's jars. */
export async function seasonCounter(ctx: PlayContext, args: SeasonCounterArgs): Promise<void> {
  const { kitchen, playerId, now } = ctx;
  const { servings } = await kitchen.seasonCounter({ playerId, ...args, now });
  await recordProgress(ctx, [{ type: "servings_seasoned", count: servings }]);
}
