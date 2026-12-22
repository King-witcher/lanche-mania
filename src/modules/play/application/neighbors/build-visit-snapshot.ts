import type { CurrentUser } from "@/modules/identity";
import type { LastActive } from "@/modules/dining";
import { customersPerHour } from "@/modules/dining/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { playerLevel } from "../player-level";
import type { SyncSummary } from "../snapshot";
import type { VisitSnapshot } from "../visit-snapshot";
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
  const cafeView = await host.cafe.getCafeView(host.playerId);
  const diningView = await host.dining.getDiningView(host.playerId);
  const neighbors = await listNeighbors(visitor, hostActivity);
  const hostView = neighbors.find((n) => n.id === host.playerId);
  ensure(hostView, SocialError.neighborNotFound);

  return {
    serverNow: visitor.now.getTime(),
    visitor: {
      player: { id: user.id, username: user.username, displayName: user.displayName },
      level: visitorLevel,
      wallet: await visitor.economy.getWalletView(visitor.playerId),
    },
    host: hostView,
    cafe: cafeView,
    kitchen: await host.kitchen.getKitchenView(host.playerId),
    dining: {
      ...diningView,
      customersPerHour: customersPerHour({
        seats: cafeView.seats,
        reputation: diningView.reputation,
        decorScore: cafeView.decorScore,
        waiters: diningView.waiters.length,
      }),
    },
    lastSync: hostSync,
    allowance: await visitor.social.getAllowance({
      visitorId: visitor.playerId,
      hostId: host.playerId,
      visitorLevel,
      now: visitor.now,
    }),
    neighbors,
    notices: [...visitor.notices],
  };
}
