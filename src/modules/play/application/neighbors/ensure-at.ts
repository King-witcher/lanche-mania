import type { Cell } from "@/modules/cafe/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";
import { standingCell } from "./standing-cell";

/** Whoever cleans the floor of a neighbor's café walked to that tile first (GDD §12). */
export async function ensureAt(ctx: NeighborContext, { x, y }: Cell): Promise<void> {
  const { cell } = await standingCell(ctx, SocialError.tooFar);
  ensure(cell.x === x && cell.y === y, SocialError.tooFar);
}
