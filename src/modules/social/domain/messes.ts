import { MAX_MESSES, MESS_EVERY_MS, TABLE_MESSES } from "@/modules/catalog";
import { stableRoll } from "@/shared/kernel";
import type { Tile } from "./stroll";

/**
 * Messes at a café for its visitors to clean (GDD §12). None is saved: one
 * shows up per slot of time, and which ones there are, and where, comes out of
 * the clock, the host and the room, the same for everybody. Only the cleaned
 * ones are logged.
 */
export type Mess = { slot: number } & ({ on: "floor"; cell: Tile } | { on: "table"; tableId: string });

/** Where a mess may be: free floor a visitor can walk to, and tables they can stand beside. */
export type MessSpots = { floor: readonly Tile[]; tableIds: readonly string[] };

const slotAt = (now: Date): number => Math.floor(now.getTime() / MESS_EVERY_MS);

/** The oldest slot whose mess is still there. */
export const oldestSlot = (now: Date): number => slotAt(now) - MAX_MESSES + 1;

export function messesAt(hostId: string, spots: MessSpots, cleaned: ReadonlySet<number>, now: Date): Mess[] {
  const oldest = oldestSlot(now);
  return Array.from({ length: MAX_MESSES }, (_, i) => oldest + i)
    .filter((slot) => !cleaned.has(slot))
    .flatMap((slot) => messOf(hostId, slot, spots) ?? []);
}

/**
 * Slots there at the same time never share a spot, because each picks from its
 * own part of the room. And a mess stays put while others come and go or
 * furniture moves elsewhere. A part with no spot left has no mess.
 */
function messOf(hostId: string, slot: number, { floor, tableIds }: MessSpots): Mess | null {
  const turn = slot % MAX_MESSES;
  const rank = (spot: string) => stableRoll(`${hostId}|${slot}|${spot}`);
  if (turn < TABLE_MESSES) {
    const tableId = highest(tableIds.filter((id) => Math.floor(stableRoll(id) * TABLE_MESSES) === turn), rank);
    if (tableId) return { slot, on: "table", tableId };
  }
  const cell = highest(floor.filter(({ x, y }) => (x + 3 * y) % MAX_MESSES === turn), ({ x, y }) => rank(`${x},${y}`));
  return cell ? { slot, on: "floor", cell } : null;
}

function highest<T>(items: readonly T[], rank: (item: T) => number): T | undefined {
  return items.reduce<{ item: T; score: number } | null>((best, item) => {
    const score = rank(item);
    return best && best.score >= score ? best : { item, score };
  }, null)?.item;
}
