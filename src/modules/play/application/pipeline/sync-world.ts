import type { CafeView } from "@/modules/cafe";
import { findRecipe, withTip } from "@/modules/catalog";
import type { CounterSupply, DiningSimulationResult, DiningView } from "@/modules/dining";
import type { KitchenView, SoldServings } from "@/modules/kitchen";
import type { LevelProgressView, ProgressEvent } from "@/modules/progression";
import type { PlayContext } from "./context";
import { grantXpWithRewards } from "../effects/grant-xp-with-rewards";
import { loadHall, loadWorld, type Hall } from "./load-world";
import type { SaleSummary, SyncSummary } from "../contracts/snapshot";

/** A café up to `now`, with everything a visitor sees of it that the customers change. */
export type WorldView = {
  cafe: CafeView;
  kitchen: KitchenView;
  dining: DiningView;
  progress: LevelProgressView;
  lastSync: SyncSummary;
};

/**
 * Brings the dining hall up to `now` and saves it. Must run once per action, after the
 * café lock, so an interval is never simulated twice.
 */
export async function syncWorld(ctx: PlayContext): Promise<SyncSummary> {
  const { summary, events, save } = await previewHall(ctx, await loadWorld(ctx));
  await save();
  if (events.length > 0) await grantXpWithRewards(ctx, summary.xpEarned, events);
  return summary;
}

/** The world as `syncWorld` would leave it, for whoever only looks: nothing is saved, so it needs no lock. */
export async function peekWorld(ctx: PlayContext): Promise<WorldView> {
  const hall = await loadHall(ctx);
  const { summary, kitchen, dining } = await previewHall(ctx, hall);
  // A mission that the sync completes adds nothing here: it only pays when the player claims it.
  const progress = await ctx.progression.getLevelProgress(ctx.playerId, summary.xpEarned);
  return { cafe: hall.cafeView, kitchen, dining, progress, lastSync: summary };
}

/**
 * What happened since the last sync (GDD §6): simulates the customers, takes the
 * servings they ate from the counters and adds up what they paid, more for the seasoned
 * servings (GDD §4) and with the tip of a popular café (GDD §6), and the XP of each dish
 * eaten (GDD §7), doubled while the player's boost lasts. Nothing is written before
 * `save`, which leaves out the XP and the missions (`events`): they come after it.
 */
async function previewHall(ctx: PlayContext, { cafeView, kitchenView }: Hall) {
  const { playerId, now } = ctx;
  const { seats, decor, comfortLevel } = cafeView;
  const hall = await ctx.dining.previewSimulation({
    playerId,
    seats,
    decorPoints: decor.points,
    comfortLevel,
    counters: counterSupply(kitchenView),
    now,
  });
  const { consumption, customersServed } = hall.result;

  const meals = await ctx.kitchen.previewConsumption({ playerId, consumption, now });
  const sold = mergeSales(meals.sold.flatMap((sales, i) => sales.map((sale) => withTip(withXp(sale), consumption[i].tipFactor))));
  const boost = await ctx.progression.previewXpBoost({ playerId, sales: sold });

  const { sales } = boost;
  const coinsEarned = sales.reduce((sum, { servings, pricePerServing }) => sum + servings * pricePerServing, 0);
  const xpEarned = sales.reduce((sum, { servings, xpPerServing }) => sum + servings * xpPerServing, 0);
  const summary: SyncSummary = { customersServed, coinsEarned, xpEarned, starVisitor: null, sales };
  return {
    summary,
    events: hallEvents(hall.result, sales),
    kitchen: meals.view,
    dining: hall.view,
    async save() {
      const credits = [{ currency: "coins" as const, amount: coinsEarned, reason: "customers" as const }];
      await Promise.all([hall.save(), meals.save(), boost.save(), ctx.economy.creditAll({ playerId, credits, now })]);
    },
  };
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
