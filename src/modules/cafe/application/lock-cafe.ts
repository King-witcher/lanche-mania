import { DomainError } from "@/shared/kernel";
import type { CafeDeps } from "./ports";

/** Called by `play` first in every action transaction. */
export async function lockCafe(deps: Pick<CafeDeps, "cafes">, playerId: string): Promise<void> {
  const cafe = await deps.cafes.lock(playerId);
  if (!cafe) throw new DomainError("cafe.not_found", undefined, { playerId });
}
