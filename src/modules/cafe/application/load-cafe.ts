import { DomainError } from "@/shared/kernel";
import { sizeForTier, type Layout } from "../domain";
import type { CafeDeps, CafeRecord } from "./ports";

export async function requireCafe(deps: Pick<CafeDeps, "cafes">, playerId: string): Promise<CafeRecord> {
  const cafe = await deps.cafes.find(playerId);
  if (!cafe) throw new DomainError("cafe.not_found", undefined, { playerId });
  return cafe;
}

export async function loadLayout(
  deps: Pick<CafeDeps, "cafes" | "items">,
  playerId: string,
): Promise<Layout> {
  const cafe = await requireCafe(deps, playerId);
  const items = await deps.items.listByPlayer(playerId);
  return { size: sizeForTier(cafe.expansionTier), items };
}
