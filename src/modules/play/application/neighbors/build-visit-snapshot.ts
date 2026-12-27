import type { CurrentUser } from "@/modules/identity";
import type { LastActive } from "@/modules/dining";
import { customersPerHour } from "@/modules/dining/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { cafeViewOf } from "../cafe-view";
import { hallCapacityOf } from "../hall-capacity";
import { forOpenTabs } from "../open-tabs";
import { playerLevel } from "../player-level";
import type { SyncSummary } from "../snapshot";
import type { VisitSnapshot } from "../visit-snapshot";
import { listMesses } from "./list-messes";
import { listNeighbors } from "./list-neighbors";
import type { NeighborContext } from "./neighbor-context";

/** What the visitor sees of the host's café, plus the visitor's own wallet and limits. */
export async function buildVisitSnapshot(
  { visitor, host }: NeighborContext,
  user: CurrentUser,
  hostSync: SyncSummary,
  /** From before this visit synced the host. */
  hostActivity: LastActive | undefined,
): Promise<VisitSnapshot> {
  const visitorLevel = await playerLevel(visitor);
  const [cafeView, kitchenView, diningView, hostProgress, neighbors, wallet, allowance, messes, keepsakes, sentGifts, [ownName]] = await Promise.all([
    cafeViewOf(host),
    host.kitchen.getKitchenView(host.playerId),
    host.dining.getDiningView(host.playerId),
    host.progression.getLevelProgress(host.playerId),
    listNeighbors(visitor, hostActivity),
    visitor.economy.getWalletView(visitor.playerId),
    visitor.social.getAllowance({
      visitorId: visitor.playerId,
      hostId: host.playerId,
      visitorLevel,
      now: visitor.now,
    }),
    listMesses(host),
    host.social.listKeepsakes(host.playerId),
    visitor.social.listSentGifts({ senderId: visitor.playerId, now: visitor.now }),
    visitor.cafe.listNames([visitor.playerId]),
  ]);
  const hostView = neighbors.find((n) => n.id === host.playerId);
  ensure(hostView, SocialError.neighborNotFound);

  return forOpenTabs({
    serverNow: visitor.now.getTime(),
    visitor: {
      player: { ...user, cafeName: ownName?.name ?? null },
      level: visitorLevel,
      wallet,
      sentGifts,
    },
    host: hostView,
    hostProgress,
    cafe: cafeView,
    kitchen: kitchenView,
    dining: {
      ...diningView,
      customersPerHour: customersPerHour(hallCapacityOf(cafeView, diningView)),
    },
    lastSync: hostSync,
    allowance,
    messes,
    keepsakes,
    neighbors,
    notices: [...visitor.notices],
  });
}
