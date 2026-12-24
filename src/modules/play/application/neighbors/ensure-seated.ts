import { seatSpots } from "@/modules/cafe/client";
import { SocialError } from "@/modules/social";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";
import { standingCell } from "./standing-cell";

/** Food comes to the table: whoever orders is sitting at one the waiters can reach (GDD §12). */
export async function ensureSeated(ctx: NeighborContext): Promise<void> {
  const { cell, cafe } = await standingCell(ctx, SocialError.notSeated);
  ensure(seatSpots(cafe).some((seat) => seat.cell.x === cell.x && seat.cell.y === cell.y), SocialError.notSeated);
}
