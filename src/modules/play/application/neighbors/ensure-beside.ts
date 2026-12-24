import { blockedCells, cellsBeside } from "@/modules/cafe/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";
import { standingCell } from "./standing-cell";

/** Whoever works at a neighbor's furniture walked there first (GDD §12). */
export async function ensureBeside(ctx: NeighborContext, itemId: string): Promise<void> {
  const { cell, cafe } = await standingCell(ctx, SocialError.tooFar);
  const item = cafe.items.find(({ id }) => id === itemId);
  ensure(item, "cafe.item_not_found");
  const room = { size: cafe.size, blocked: blockedCells(cafe.items) };
  ensure(cellsBeside(room, item).some(({ x, y }) => x === cell.x && y === cell.y), SocialError.tooFar);
}
