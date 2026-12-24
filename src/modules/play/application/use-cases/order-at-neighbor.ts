import { findRecipe } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import type { KitchenErrorCode } from "@/modules/kitchen/client";
import { ensure } from "@/shared/kernel";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import { ensureOpen } from "../neighbors/ensure-open";
import { ensureSeated } from "../neighbors/ensure-seated";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { playerLevel } from "../player-level";
import { servingsText } from "../servings";

export type OrderAtNeighborArgs = { counterId: string; servings: number };

const counterEmpty: KitchenErrorCode = "kitchen.not_enough_servings";

/**
 * The visitor eats servings from a neighbor's counter (GDD §12): pays the
 * menu price to the host, both get XP per serving; appetite and the
 * half-a-counter rule cap it. A closed café sells to nobody, and the visitor
 * has to be sitting at a table: a waiter brings the dish (only in the scene).
 */
export async function orderAtNeighbor(
  ctx: NeighborContext,
  { counterId, servings }: OrderAtNeighborArgs,
): Promise<void> {
  const { visitor, host, hostUser } = ctx;
  const { now } = visitor;
  await ensureOpen(ctx);
  await ensureSeated(ctx);
  const counter = (await host.kitchen.getKitchenView(host.playerId)).counters.find((c) => c.id === counterId);
  // Missing counter or servings are re-checked by serveNeighbor; here we only need the dish.
  ensure(counter?.recipeKey, counterEmpty);
  const recipeKey = counter.recipeKey;

  const plan = await visitor.social.recordOrder({
    visitorId: visitor.playerId,
    hostId: host.playerId,
    visitorLevel: await playerLevel(visitor),
    hostLevel: await playerLevel(host),
    recipeKey,
    servings,
    pricePerServing: counter.pricePerServing,
    servingsOnCounter: counter.servings,
    now,
  });
  await visitor.economy.debit({
    playerId: visitor.playerId,
    currency: "coins",
    amount: plan.coins,
    reason: "neighbor_order",
    ref: recipeKey,
    now,
  });
  await host.kitchen.serveNeighbor({ playerId: host.playerId, counterId, servings: plan.servings, now });
  await host.economy.credit({
    playerId: host.playerId,
    currency: "coins",
    amount: plan.coins,
    reason: "neighbor_sale",
    ref: recipeKey,
    now,
  });
  // The host's screen celebrates a level gained here on its next sync.
  await grantXpWithRewards(host, plan.hostXp);
  await grantXpWithRewards(visitor, plan.visitorXp, [{ type: "ate_at_neighbor", servings: plan.servings }]);

  const dish = findRecipe(recipeKey)?.name ?? "prato";
  visitor.notices.push(
    `Você pediu ${servingsText(plan.servings)} de ${dish} na lanchonete de ${hostUser.displayName}: ` +
      `−${formatCoins(plan.coins)} moedas, +${plan.visitorXp} XP`,
  );
}
