import "server-only";
import { connection } from "next/server";
import type { CurrentUser } from "@/modules/identity";
import { sql, withTransaction } from "@/shared/db";
import { systemNow } from "@/shared/kernel";
import { playInTransaction } from "./application/pipeline/run-player-action";
import { loadVisitSnapshot, type LoadVisitResult } from "./application/neighbors/load-visit";
import type { CafeShowcase } from "./application/showcase/cafe-showcase";
import { loadShowcase } from "./application/showcase/load-showcase";
import type { GameSnapshot } from "./application/contracts/snapshot";

/**
 * Server API of the game screen. `play` is the only module that composes
 * the other game modules; player actions live in `./ui/actions.ts`.
 */

/** Initial state for the game page: creates the player's café on first access and syncs it. */
export async function loadGame(user: CurrentUser): Promise<GameSnapshot> {
  const now = systemNow();
  return withTransaction((tx) => playInTransaction(tx, user, now));
}

/**
 * Initial state for a neighbor's café (GDD §12): "own_cafe" when the user
 * opened their own username, "not_found" when no such player has a café.
 * Only reads: it saves nothing of the host's and never waits for their café's lock.
 */
export async function loadVisit(user: CurrentUser, hostUsername: string): Promise<LoadVisitResult> {
  return loadVisitSnapshot(user, hostUsername, systemNow());
}

/** A café as anyone with its link sees it, without an account. Null when no such player has a café. */
export async function loadCafeShowcase(username: string): Promise<CafeShowcase | null> {
  // Reading the clock needs a request (cacheComponents), and this page looks at no cookie before it.
  await connection();
  return loadShowcase(sql, username, systemNow());
}

// Loaded only when a picture is asked for: the game's pages do not pay for the image libraries.
const picture = () => import("./ui/picture/share-picture");

/** The picture of a link to somebody's café. */
export const cafeSharePicture = async (cafe: CafeShowcase): Promise<Buffer> => (await picture()).cafeSharePicture(cafe);

/** The picture of the game's own link. */
export const gameSharePicture = async (): Promise<Buffer> => (await picture()).gameSharePicture();

export { SHARE_PICTURE } from "./ui/picture/share-size";
export { ShowcaseCard } from "./ui/share/showcase-card";
export { cafeTitle } from "./application/cafe-title";
export type { CafeShowcase } from "./application/showcase/cafe-showcase";
export { postPresence } from "./ui/presence/presence-edge";
export type { ActionResult, GameSnapshot, NeighborView, PlayerView, SyncSummary } from "./application/contracts/snapshot";
export type { LoadVisitResult } from "./application/neighbors/load-visit";
export type { NeighborAllowanceView, VisitActionResult, VisitSnapshot } from "./application/contracts/visit-snapshot";
