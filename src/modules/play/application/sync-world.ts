import { findRecipe, xpPerServing } from "@/modules/catalog";
import type { CounterConsumption, CounterSupply } from "@/modules/dining";
import type { KitchenView } from "@/modules/kitchen";
import type { PlayContext } from "./context";
import { grantXpWithRewards } from "./grant-xp-with-rewards";
import type { SaleSummary, SyncSummary } from "./snapshot";

/**
 * Brings the dining hall up to `now` (GDD §6): simulates the customers since
 * the last sync, takes the servings they ate from the counters, credits what
 * they paid, grants the XP of each dish eaten (GDD §7) and counts them for
 * missions. Must run once per action, after the café lock, so an interval is never simulated twice.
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
  const sales = salesOf(result.consumption, kitchenView);
  const xpEarned = sales.reduce((sum, sale) => sum + sale.servings * sale.xpPerServing, 0);
  if (result.customersServed > 0) {
    await grantXpWithRewards(ctx, xpEarned, [{ type: "customers_served", count: result.customersServed }]);
  }

  return {
    customersServed: result.customersServed,
    customersMissed: result.customersMissed,
    coinsEarned: result.coinsEarned,
    xpEarned,
    reputationChange: result.reputationChange,
    sales,
  };
}

/** `kitchen` as it was before the servings were taken: an emptied counter forgets its dish. */
function salesOf(consumption: readonly CounterConsumption[], { counters }: KitchenView): SaleSummary[] {
  return consumption.flatMap(({ counterId, count }) => {
    const counter = counters.find((c) => c.id === counterId);
    const recipe = counter?.recipeKey ? findRecipe(counter.recipeKey) : undefined;
    if (!counter || !recipe) return [];
    return [
      {
        recipeKey: recipe.key,
        servings: count,
        pricePerServing: counter.pricePerServing,
        xpPerServing: xpPerServing(recipe),
      },
    ];
  });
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
