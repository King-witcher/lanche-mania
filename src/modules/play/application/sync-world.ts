import { findRecipe, withTip } from "@/modules/catalog";
import type { CounterSupply, DiningSimulationResult } from "@/modules/dining";
import type { KitchenView, SoldServings } from "@/modules/kitchen";
import type { ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "./context";
import { grantXpWithRewards } from "./grant-xp-with-rewards";
import { loadWorld } from "./load-world";
import type { SaleSummary, SyncSummary } from "./snapshot";

/**
 * Brings the dining hall up to `now` (GDD §6): simulates the customers since
 * the last sync, takes the servings they ate from the counters, credits what
 * they paid, more for the seasoned servings (GDD §4) and with the tip of a
 * popular café (GDD §6), grants the XP of each dish eaten (GDD §7), doubled
 * while the player's boost lasts, and counts them for missions. Must run once per action,
 * after the café lock, so an interval is never simulated twice.
 */
export async function syncWorld(ctx: PlayContext): Promise<SyncSummary> {
  const { playerId, now } = ctx;
  const { cafeView, kitchenView } = await loadWorld(ctx);
  const { seats, decor, comfortLevel } = cafeView;

  const result = await ctx.dining.simulate({
    playerId,
    seats,
    decorPoints: decor.points,
    comfortLevel,
    counters: counterSupply(kitchenView),
    now,
  });

  const eaten = await ctx.kitchen.consumeServings({ playerId, consumption: result.consumption, now });
  const sold = mergeSales(eaten.flatMap((sales, i) => sales.map((sale) => withTip(withXp(sale), result.consumption[i].tipFactor))));
  const coinsEarned = sold.reduce((sum, { servings, pricePerServing }) => sum + servings * pricePerServing, 0);
  if (coinsEarned > 0) {
    await ctx.economy.credit({ playerId, currency: "coins", amount: coinsEarned, reason: "customers", now });
  }
  const sales = await ctx.progression.spendXpBoost({ playerId, sales: sold });
  const xpEarned = sales.reduce((sum, sale) => sum + sale.servings * sale.xpPerServing, 0);
  const events = hallEvents(result, sales);
  if (events.length > 0) await grantXpWithRewards(ctx, xpEarned, events);

  return { customersServed: result.customersServed, coinsEarned, xpEarned, starVisitor: null, sales };
}

/** What the hall did, for the missions and the challenges. */
function hallEvents({ customersServed, servedWithHighRating, servedByChoice }: DiningSimulationResult, sales: readonly SaleSummary[]): ProgressEvent[] {
  if (customersServed === 0) return [];
  return [
    { type: "customers_served", count: customersServed },
    ...(servedWithHighRating > 0 ? [{ type: "served_with_high_rating" as const, count: servedWithHighRating }] : []),
    ...servedByChoice.map(({ dishes, served }) => ({ type: "served_with_choice" as const, dishes, count: served })),
    ...sales.map(({ recipeKey, servings, pricePerServing }) => ({
      type: "dish_sold" as const,
      recipeKey,
      count: servings,
      coins: servings * pricePerServing,
    })),
  ];
}

function withXp(sold: SoldServings): SaleSummary {
  return { ...sold, xpPerServing: findRecipe(sold.recipeKey)?.xpPerServing ?? 0 };
}

/** The tip changes little by little, and most of the time not enough to change the whole coins of a dish: those are one sale. */
function mergeSales(sales: readonly SaleSummary[]): SaleSummary[] {
  const merged = new Map<string, SaleSummary>();
  for (const sale of sales) {
    const id = `${sale.recipeKey}|${sale.pricePerServing}|${sale.xpPerServing}`;
    const known = merged.get(id);
    merged.set(id, { ...sale, servings: sale.servings + (known?.servings ?? 0) });
  }
  return [...merged.values()];
}

function counterSupply({ counters }: KitchenView): CounterSupply[] {
  return counters.flatMap(({ id, recipeKey, servings }) => (recipeKey && servings > 0 ? [{ counterId: id, recipeKey, servings }] : []));
}
