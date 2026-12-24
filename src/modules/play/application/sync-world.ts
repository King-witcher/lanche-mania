import { FORGIVING_LEVELS, findRecipe, worthInRoom } from "@/modules/catalog";
import { stationsIn } from "@/modules/cafe/client";
import type { CounterSupply, DiningSimulationResult } from "@/modules/dining";
import { decorFactor } from "@/modules/dining/client";
import type { KitchenView, SoldServings } from "@/modules/kitchen";
import type { ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "./context";
import { grantXpWithRewards } from "./grant-xp-with-rewards";
import { loadWorld } from "./load-world";
import { playerLevel } from "./player-level";
import type { SaleSummary, SyncSummary } from "./snapshot";

/**
 * Brings the dining hall up to `now` (GDD §6): simulates the customers since
 * the last sync, takes the servings they ate from the counters, credits what
 * they paid, more for the seasoned servings (GDD §4) and in a prettier room
 * (GDD §6), grants the XP of each dish eaten (GDD §7), doubled
 * while the player's boost lasts, and counts them for missions. Must run once per action,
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
    stations: stationsIn(cafeView),
    counters: counterSupply(kitchenView),
    forgivesNoFood: (await playerLevel(ctx)) <= FORGIVING_LEVELS,
    now,
  });

  const eaten = await ctx.kitchen.consumeServings({ playerId, consumption: result.consumption, now });
  const roomFactor = decorFactor(decorScore);
  const sold = eaten.map((sale) => worthInRoom(withXp(sale), roomFactor));
  const coinsEarned = sold.reduce((sum, { servings, pricePerServing }) => sum + servings * pricePerServing, 0);
  if (coinsEarned > 0) {
    await ctx.economy.credit({ playerId, currency: "coins", amount: coinsEarned, reason: "customers", now });
  }
  const sales = await ctx.progression.spendXpBoost({ playerId, sales: sold });
  const xpEarned = sales.reduce((sum, sale) => sum + sale.servings * sale.xpPerServing, 0);
  const events = hallEvents(result, sales);
  if (events.length > 0) await grantXpWithRewards(ctx, xpEarned, events);

  return {
    customersServed: result.customersServed,
    customersMissed: result.customersMissed,
    customersForgiven: result.customersForgiven,
    coinsEarned,
    xpEarned,
    starsChange: result.starsChange,
    closedBecause: result.closedBecause,
    starVisitor: null,
    sales,
  };
}

/**
 * What the hall did, in order: food only runs out during an interval, so
 * everybody who ate came before whoever found nothing.
 */
function hallEvents(
  { customersServed, servedAtFiveStars, customersMissed }: DiningSimulationResult,
  sales: readonly SaleSummary[],
): ProgressEvent[] {
  return [
    ...(customersServed > 0 ? [{ type: "customers_served" as const, count: customersServed }] : []),
    ...(servedAtFiveStars > 0 ? [{ type: "served_at_five_stars" as const, count: servedAtFiveStars }] : []),
    ...sales.map(({ recipeKey, servings, pricePerServing }) => ({
      type: "dish_sold" as const,
      recipeKey,
      count: servings,
      coins: servings * pricePerServing,
    })),
    ...(customersMissed > 0 ? [{ type: "customers_missed" as const, count: customersMissed }] : []),
  ];
}

function withXp(sold: SoldServings): SaleSummary {
  return { ...sold, xpPerServing: findRecipe(sold.recipeKey)?.xpPerServing ?? 0 };
}

function counterSupply({ counters }: KitchenView): CounterSupply[] {
  return counters
    .filter(({ servings }) => servings > 0)
    .map(({ id, servings }) => ({ counterId: id, servings }));
}
