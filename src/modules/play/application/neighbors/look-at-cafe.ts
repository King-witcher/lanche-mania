import { findResident } from "@/modules/catalog";
import type { CurrentUser } from "@/modules/identity";
import { withReadOnlyTransaction, withTransaction, type Db } from "@/shared/db";
import { createPlayContext } from "../pipeline/context";
import { ensurePlayerInitialized } from "../pipeline/ensure-player-initialized";
import { buildResidentVisit } from "../residents/build-resident-visit";
import { peekWorld } from "../pipeline/sync-world";
import type { VisitSnapshot } from "../contracts/visit-snapshot";
import { buildVisitSnapshot } from "./build-visit-snapshot";
import { findHost } from "./find-host";

/**
 * A neighbor's café up to `now`, only by reading: the owner is never kept waiting by who
 * is looking (every 15 s, for each visitor), nor waits for them.
 */
export async function lookAtCafe(user: CurrentUser, hostUsername: string, now: Date): Promise<VisitSnapshot> {
  const look = () => withReadOnlyTransaction((tx) => lookInTransaction(tx, user, hostUsername, now));
  const seen = await look();
  if (seen) return seen;

  await withTransaction((tx) => ensurePlayerInitialized(createPlayContext(tx, user.id, now)));
  const seenNow = await look();
  if (!seenNow) throw new Error(`no café after creating it for ${user.id}`);
  return seenNow;
}

/**
 * The same in an open transaction, which can be read-only. Null when the visitor followed a link
 * before ever opening the game: their own café has to be created first.
 */
export async function lookInTransaction(tx: Db, user: CurrentUser, hostUsername: string, now: Date): Promise<VisitSnapshot | null> {
  const visitor = createPlayContext(tx, user.id, now);
  const resident = findResident(hostUsername);
  if (resident) return (await visitor.cafe.hasCafe(user.id)) ? buildResidentVisit(visitor, user, resident) : null;

  const [hostUser, hasCafe] = await Promise.all([findHost(visitor, hostUsername), visitor.cafe.hasCafe(user.id)]);
  if (!hasCafe) return null;

  const host = createPlayContext(tx, hostUser.id, now);
  return buildVisitSnapshot({ visitor, host }, user, await peekWorld(host));
}
