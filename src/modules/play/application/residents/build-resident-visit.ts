import { type Resident, xpToReachLevel } from "@/modules/catalog";
import { roomDecor } from "@/modules/cafe/client";
import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { PlayContext } from "../pipeline/context";
import { listNeighbors } from "../neighbors/list-neighbors";
import { playerLevel } from "../lookups/player-level";
import type { VisitSnapshot } from "../contracts/visit-snapshot";
import { residentDining, residentKitchen } from "../../domain/resident-day";
import { residentRoom } from "../../domain/resident-room";

/** Who is already at the tables when the visitor gets there. */
const GUESTS_ON_ARRIVAL = 6;

/** The visit to a resident's café (GDD §12): only the visitor comes from the database. */
export async function buildResidentVisit(visitor: PlayContext, user: CurrentUser, resident: Resident): Promise<VisitSnapshot> {
  const visitorId = visitor.playerId;
  const [level, users] = await Promise.all([playerLevel(visitor), visitor.identity.listUsers()]);
  const [neighbors, wallet, allowance, sentGifts, [ownName]] = await Promise.all([
    listNeighbors(visitor, users),
    visitor.economy.getWalletView(visitorId),
    // Only to eat: helps and ratings have a limit per neighbor, so each new resident would be coins and XP for free.
    visitor.social.getAllowance({ visitorId, hostId: null, visitorLevel: level, now: visitor.now }),
    visitor.social.listSentGifts({ senderId: visitorId, now: visitor.now }),
    visitor.cafe.listNames([visitorId]),
  ]);
  const host = neighbors.find(({ id }) => id === resident.key);
  ensure(host, SocialError.neighborNotFound);

  const nowMs = visitor.now.getTime();
  const room = residentRoom(resident);
  const cafe = { ...room, decor: roomDecor(room, nowMs) };
  const kitchen = residentKitchen(resident, cafe.items, nowMs);
  return {
    serverNow: nowMs,
    visitor: { player: { ...user, cafeName: ownName?.name ?? null }, level, wallet, sentGifts },
    host,
    hostProgress: halfwayThrough(resident.level),
    cafe,
    kitchen,
    dining: residentDining(resident, cafe, kitchen, nowMs),
    lastSync: {
      customersServed: GUESTS_ON_ARRIVAL,
      coinsEarned: 0,
      xpEarned: 0,
      starVisitor: null,
      sales: [],
    },
    allowance,
    messes: [],
    keepsakes: [],
    neighbors,
    notices: [...visitor.notices],
  };
}

function halfwayThrough(level: number): VisitSnapshot["hostProgress"] {
  const [xpForCurrentLevel, xpForNextLevel] = [xpToReachLevel(level), xpToReachLevel(level + 1)];
  return { level, xpForCurrentLevel, xpForNextLevel, xp: Math.round((xpForCurrentLevel + xpForNextLevel) / 2) };
}
