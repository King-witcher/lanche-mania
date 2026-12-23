import { DiningError } from "@/modules/dining";
import { ensure } from "@/shared/kernel";
import type { NeighborContext } from "./neighbor-context";

/** A closed café leaves its visitors at the door: they can do nothing there (GDD §12). */
export async function ensureOpen({ host }: NeighborContext): Promise<void> {
  const { opening } = await host.dining.getDiningView(host.playerId);
  ensure(opening.isOpen, DiningError.closed);
}
