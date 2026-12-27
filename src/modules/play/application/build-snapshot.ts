import type { CurrentUser } from "@/modules/identity";
import { customersPerHour } from "@/modules/dining/client";
import { cafeViewOf } from "./cafe-view";
import type { PlayContext } from "./context";
import { hallCapacityOf } from "./hall-capacity";
import { listNeighbors } from "./neighbors/list-neighbors";
import { forOpenTabs } from "./open-tabs";
import type { GameSnapshot, SyncSummary } from "./snapshot";

/** Full, serializable state of the player's game after the action. */
export async function buildSnapshot(
  ctx: PlayContext,
  /** From the session, so from before the action. */
  user: CurrentUser,
  lastSync: SyncSummary,
): Promise<GameSnapshot> {
  const { playerId } = ctx;
  const [wallet, progress, challenges, loyalty, xpBoost, cafeView, kitchenView, pantry, diningView, neighbors, letters, received, keepsakes, sent, player] =
    await Promise.all([
      ctx.economy.getWalletView(playerId),
      ctx.progression.getProgressView(playerId),
      ctx.progression.getChallengesView(playerId),
      ctx.progression.getLoyaltyView(playerId, ctx.now),
      ctx.progression.getXpBoostView(playerId, ctx.now),
      cafeViewOf(ctx),
      ctx.kitchen.getKitchenView(playerId),
      ctx.kitchen.getPantry(playerId),
      ctx.dining.getDiningView(playerId),
      listNeighbors(ctx),
      ctx.social.listLetters(playerId),
      ctx.social.listGifts(playerId),
      ctx.social.listKeepsakes(playerId),
      ctx.social.listSentGifts({ senderId: playerId, now: ctx.now }),
      ctx.identity.findUserById(playerId),
    ]);

  return forOpenTabs({
    serverNow: ctx.now.getTime(),
    player: { ...(player ?? user), cafeName: cafeView.name },
    wallet,
    progress,
    challenges,
    loyalty,
    xpBoost,
    cafe: cafeView,
    kitchen: kitchenView,
    pantry,
    dining: {
      ...diningView,
      customersPerHour: customersPerHour(hallCapacityOf(cafeView, diningView)),
    },
    lastSync,
    notices: [...ctx.notices],
    neighbors,
    letters,
    gifts: { received, keepsakes, sent },
  });
}
