import { findRecipe, xpPerServing } from "@/modules/catalog";
import type { ClosingReason, CounterConsumption, CounterSupply } from "@/modules/dining";
import type { KitchenView } from "@/modules/kitchen";
import type { ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "./context";
import { grantXpWithRewards } from "./grant-xp-with-rewards";
import { loadWorld } from "./load-world";
import type { SaleSummary, SyncSummary } from "./snapshot";

const CLOSED_BY_ITSELF: Record<ClosingReason, string> = {
  scheduled: "A comida acabou e a lanchonete fechou, como você pediu.",
  reputation_limit: "Sem comida no balcão, a lanchonete fechou sozinha para a nota não cair mais. Sirva um prato e abra pela porta.",
};

/**
 * Brings the dining hall up to `now` (GDD §6): simulates the customers since
 * the last sync, takes the servings they ate from the counters, credits what
 * they paid, grants the XP of each dish eaten (GDD §7), doubled while the
 * player's boost lasts, and counts them for missions. Must run once per action,
 * after the café lock, so an interval is never simulated twice.
 */
export async function syncWorld(ctx: PlayContext): Promise<SyncSummary> {
  const { playerId, now } = ctx;
  const { cafeView, kitchenView } = await loadWorld(ctx);
  const { seats, decorScore } = cafeView;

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
  const sold = salesOf(result.consumption, kitchenView);
  const sales = await ctx.progression.spendXpBoost({ playerId, sales: sold });
  const xpEarned = sales.reduce((sum, sale) => sum + sale.servings * sale.xpPerServing, 0);
  // From the dishes as they were sold: the boost may have split one in two.
  const events = hallEvents(result, sold);
  if (events.length > 0) await grantXpWithRewards(ctx, xpEarned, events);
  if (result.closedBecause) ctx.notices.push(CLOSED_BY_ITSELF[result.closedBecause]);

  return {
    customersServed: result.customersServed,
    customersMissed: result.customersMissed,
    coinsEarned: result.coinsEarned,
    xpEarned,
    starsChange: result.starsChange,
    sales,
  };
}

/**
 * What the hall did, in order: food only runs out during an interval, so
 * everybody who ate came before whoever found nothing.
 */
function hallEvents(
  { customersServed, customersMissed }: { customersServed: number; customersMissed: number },
  sales: readonly SaleSummary[],
): ProgressEvent[] {
  return [
    ...(customersServed > 0 ? [{ type: "customers_served" as const, count: customersServed }] : []),
    ...sales.map(({ recipeKey, servings, pricePerServing }) => ({
      type: "dish_sold" as const,
      recipeKey,
      count: servings,
      coins: servings * pricePerServing,
    })),
    ...(customersMissed > 0 ? [{ type: "customers_missed" as const, count: customersMissed }] : []),
  ];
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
    .filter(({ servings }) => servings > 0)
    .map(({ id, servings, pricePerServing }) => ({ counterId: id, servings, pricePerServing }));
}
