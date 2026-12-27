import type { CurrentUser } from "@/modules/identity";
import { SocialError } from "@/modules/social";
import { isDomainError } from "@/shared/kernel";
import type { VisitSnapshot } from "../contracts/visit-snapshot";
import { lookAtCafe } from "./look-at-cafe";

export type LoadVisitResult =
  | { kind: "visit"; snapshot: VisitSnapshot }
  | { kind: "own_cafe" }
  | { kind: "not_found" };

/** Initial state for the visit page; the page turns the two misses into a redirect / 404. */
export async function loadVisitSnapshot(user: CurrentUser, hostUsername: string, now: Date): Promise<LoadVisitResult> {
  try {
    return { kind: "visit", snapshot: await lookAtCafe(user, hostUsername, now) };
  } catch (error) {
    if (isDomainError(error) && error.code === SocialError.ownCafe) return { kind: "own_cafe" };
    if (isDomainError(error) && error.code === SocialError.neighborNotFound) return { kind: "not_found" };
    throw error;
  }
}
