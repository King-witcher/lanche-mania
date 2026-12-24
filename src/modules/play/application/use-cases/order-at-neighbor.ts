import type { KitchenErrorCode } from "@/modules/kitchen/client";
import { ensure } from "@/shared/kernel";
import { grantXpWithRewards } from "../grant-xp-with-rewards";
import { eatOut } from "../neighbors/eat-out";
import { ensureOpen } from "../neighbors/ensure-open";
import { ensureSeated } from "../neighbors/ensure-seated";
import type { NeighborContext } from "../neighbors/neighbor-context";
import { playerLevel } from "../player-level";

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

  const plan = await eatOut(visitor, {
    hostId: host.playerId,
    hostName: hostUser.displayName,
    hostLevel: await playerLevel(host),
    recipeKey,
    servings,
    pricePerServing: counter.pricePerServing,
    servingsOnCounter: counter.servings,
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
}
