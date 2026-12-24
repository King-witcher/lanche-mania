import { type Resident, xpToReachLevel } from "@/modules/catalog";
import { decorScore } from "@/modules/cafe/client";
import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../context";
import { listNeighbors } from "../neighbors/list-neighbors";
import { playerLevel } from "../player-level";
import type { VisitSnapshot } from "../visit-snapshot";
import { residentDining, residentKitchen } from "./resident-day";
import { residentRoom } from "./resident-views";

/** Who is already at the tables when the visitor gets there. */
const GUESTS_ON_ARRIVAL = 6;

/** There to be looked at: no orders, helps or ratings, which would be coins and XP for free with each new resident. */
const NOTHING_TO_DO: VisitSnapshot["allowance"] = {
  appetiteMax: 0,
  appetiteLeft: 0,
  appetiteRefillAt: null,
  helpsMax: 0,
  helpsLeft: 0,
  helpsRefillAt: null,
  canRate: false,
  ratingRefillAt: null,
};

/** The visit to a resident's café (GDD §12): only the visitor comes from the database. */
export async function buildResidentVisit(visitor: PlayContext, user: CurrentUser, resident: Resident): Promise<VisitSnapshot> {
  const [level, neighbors, wallet, [ownName]] = await Promise.all([
    playerLevel(visitor),
    listNeighbors(visitor),
    visitor.economy.getWalletView(visitor.playerId),
    visitor.cafe.listNames([visitor.playerId]),
  ]);
  const host = neighbors.find(({ id }) => id === resident.key);
  ensure(host, SocialError.neighborNotFound);

  const nowMs = visitor.now.getTime();
  const room = residentRoom(resident);
  const cafe = { ...room, decorScore: decorScore(room, nowMs, resident.level) };
  return {
    serverNow: nowMs,
    visitor: { player: { ...user, cafeName: ownName?.name ?? null }, level, wallet },
    host,
    hostProgress: halfwayThrough(resident.level),
    cafe,
    kitchen: residentKitchen(resident, cafe.items, nowMs),
    dining: residentDining(resident, cafe, nowMs),
    lastSync: {
      customersServed: GUESTS_ON_ARRIVAL,
      customersMissed: 0,
      customersForgiven: 0,
      coinsEarned: 0,
      xpEarned: 0,
      starsChange: 0,
      closedBecause: null,
      starVisitor: null,
      sales: [],
    },
    allowance: NOTHING_TO_DO,
    messes: [],
    neighbors,
    notices: [...visitor.notices],
  };
}

function halfwayThrough(level: number): VisitSnapshot["hostProgress"] {
  const [xpForCurrentLevel, xpForNextLevel] = [xpToReachLevel(level), xpToReachLevel(level + 1)];
  return { level, xpForCurrentLevel, xpForNextLevel, xp: Math.round((xpForCurrentLevel + xpForNextLevel) / 2) };
}
