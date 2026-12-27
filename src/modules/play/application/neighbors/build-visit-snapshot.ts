import type { CurrentUser } from "@/modules/identity";
import type { LastActive } from "@/modules/dining";
import { customersPerHour } from "@/modules/dining/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import { hallCapacityOf } from "../../domain/hall-capacity";
import { playerLevel } from "../lookups/player-level";
import type { WorldView } from "../pipeline/sync-world";
import type { VisitSnapshot } from "../contracts/visit-snapshot";
import { listMesses } from "./list-messes";
import { listNeighbors } from "./list-neighbors";
import type { NeighborContext } from "./neighbor-context";

/** What the visitor sees of the host's café, plus the visitor's own wallet and limits. */
export async function buildVisitSnapshot(
  { visitor, host }: Pick<NeighborContext, "visitor" | "host">,
  user: CurrentUser,
  { cafe, kitchen, dining, progress, lastSync }: WorldView,
  /** From before the action synced the host. A look does not sync: what the database says is still right. */
  hostActivity?: LastActive,
): Promise<VisitSnapshot> {
  const [visitorLevel, users] = await Promise.all([playerLevel(visitor), visitor.identity.listUsers()]);
  const [listed, wallet, allowance, messes, keepsakes, sentGifts, [ownName]] =
    await Promise.all([
      listNeighbors(visitor, users, hostActivity),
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
  // The customers may have just taken the host to another level, which a look does not save.
  const neighbors = listed.map((n) => (n.id === host.playerId ? { ...n, level: progress.level } : n));
  const hostView = neighbors.find((n) => n.id === host.playerId);
  ensure(hostView, SocialError.neighborNotFound);

  return {
    serverNow: visitor.now.getTime(),
    visitor: {
      player: { ...user, cafeName: ownName?.name ?? null },
      level: visitorLevel,
      wallet,
      sentGifts,
    },
    host: hostView,
    hostProgress: progress,
    cafe,
    kitchen,
    dining: { ...dining, customersPerHour: customersPerHour(hallCapacityOf(cafe, dining)) },
    lastSync,
    allowance,
    messes,
    keepsakes,
    neighbors,
    notices: [...visitor.notices],
  };
}
