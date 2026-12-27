import type { CurrentUser } from "@/modules/identity";
import { customersPerHour } from "@/modules/dining/client";
import { cafeViewOf } from "../lookups/cafe-view";
import type { PlayContext } from "./context";
import { hallCapacityOf } from "../../domain/hall-capacity";
import { listNeighbors } from "../neighbors/list-neighbors";
import type { GameSnapshot, SyncSummary } from "../contracts/snapshot";

/** Full, serializable state of the player's game after the action. */
export async function buildSnapshot(
  ctx: PlayContext,
  /** From the session, so from before the action. */
  user: CurrentUser,
  lastSync: SyncSummary,
): Promise<GameSnapshot> {
  const { playerId } = ctx;
  // With the player among them: the action may have changed their profile.
  const users = await ctx.identity.listUsers();
  const [wallet, progress, challenges, loyalty, xpBoost, cafeView, kitchenView, pantry, diningView, neighbors, letters, received, keepsakes, sent] =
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
      listNeighbors(ctx, users),
      ctx.social.listLetters(playerId),
      ctx.social.listGifts(playerId),
      ctx.social.listKeepsakes(playerId),
      ctx.social.listSentGifts({ senderId: playerId, now: ctx.now }),
    ]);

  return {
    serverNow: ctx.now.getTime(),
    player: { ...(users.find(({ id }) => id === playerId) ?? user), cafeName: cafeView.name },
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
  };
}
