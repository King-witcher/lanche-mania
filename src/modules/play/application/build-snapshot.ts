import type { CurrentUser } from "@/modules/identity";
import { customersPerHour } from "@/modules/dining/client";
import type { PlayContext } from "./context";
import { listNeighbors } from "./neighbors/list-neighbors";
import type { GameSnapshot, SyncSummary } from "./snapshot";

/** Full, serializable state of the player's game after the action. */
export async function buildSnapshot(
  ctx: PlayContext,
  user: CurrentUser,
  lastSync: SyncSummary,
): Promise<GameSnapshot> {
  const { playerId } = ctx;
  const wallet = await ctx.economy.getWalletView(playerId);
  const progress = await ctx.progression.getProgressView(playerId);
  const loyalty = await ctx.progression.getLoyaltyView(playerId, ctx.now);
  const cafeView = await ctx.cafe.getCafeView(playerId);
  const kitchenView = await ctx.kitchen.getKitchenView(playerId);
  const diningView = await ctx.dining.getDiningView(playerId);
  const neighbors = await listNeighbors(ctx);

  return {
    serverNow: ctx.now.getTime(),
    player: { id: user.id, username: user.username, displayName: user.displayName },
    wallet,
    progress,
    loyalty,
    cafe: cafeView,
    kitchen: kitchenView,
    dining: {
      ...diningView,
      customersPerHour: customersPerHour({
        seats: cafeView.seats,
        reputation: diningView.reputation,
        decorScore: cafeView.decorScore,
        waiters: diningView.waiters.length,
      }),
    },
    lastSync,
    notices: [...ctx.notices],
    neighbors,
  };
}
