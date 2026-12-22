import type { CounterSupply } from "@/modules/dining";
import type { KitchenView } from "@/modules/kitchen";
import type { PlayContext } from "./context";
import { recordProgress } from "./record-progress";
import type { SyncSummary } from "./snapshot";

/**
 * Brings the dining hall up to `now` (GDD §6): simulates the customers since
 * the last sync, takes the servings they ate from the counters, credits what
 * they paid and counts them for missions. Must run once per action, after
 * the café lock, so an interval is never simulated twice.
 */
export async function syncWorld(ctx: PlayContext): Promise<SyncSummary> {
  const { playerId, now } = ctx;
  const { seats, decorScore } = await ctx.cafe.getCafeView(playerId);
  const kitchenView = await ctx.kitchen.getKitchenView(playerId);

  const result = await ctx.dining.simulate({
    playerId,
    seats,
    decorScore,
    counters: counterSupply(kitchenView),
    now,
  });

  if (result.consumption.length > 0) {
    await ctx.kitchen.consumeServings({ playerId, consumption: result.consumption, now });
  }
  if (result.coinsEarned > 0) {
    await ctx.economy.credit({ playerId, currency: "coins", amount: result.coinsEarned, reason: "customers", now });
  }
  if (result.customersServed > 0) {
    await recordProgress(ctx, [{ type: "customers_served", count: result.customersServed }]);
  }

  return {
    customersServed: result.customersServed,
    customersMissed: result.customersMissed,
    coinsEarned: result.coinsEarned,
  };
}

function counterSupply({ counters }: KitchenView): CounterSupply[] {
  return counters
    .filter((c) => c.servings > 0 && c.filledAt !== null)
    .map((c) => ({
      counterId: c.id,
      servings: c.servings,
      pricePerServing: c.pricePerServing,
      filledAtMs: c.filledAt!,
    }));
}
