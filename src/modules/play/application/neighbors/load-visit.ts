import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { withRollback } from "@/shared/db";
import { isDomainError } from "@/shared/kernel";
import type { VisitSnapshot } from "../visit-snapshot";
import { visitInTransaction } from "./run-neighbor-action";

export type LoadVisitResult =
  | { kind: "visit"; snapshot: VisitSnapshot }
  | { kind: "own_cafe" }
  | { kind: "not_found" };

/** Initial state for the visit page; the page turns the two misses into a redirect / 404. */
export async function loadVisitSnapshot(user: CurrentUser, hostUsername: string, now: Date): Promise<LoadVisitResult> {
  try {
    const snapshot = await withRollback((tx) => visitInTransaction(tx, user, hostUsername, now));
    return { kind: "visit", snapshot };
  } catch (error) {
    if (isDomainError(error) && error.code === SocialError.ownCafe) return { kind: "own_cafe" };
    if (isDomainError(error) && error.code === SocialError.neighborNotFound) return { kind: "not_found" };
    throw error;
  }
}
