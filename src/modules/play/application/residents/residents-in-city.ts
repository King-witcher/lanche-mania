import type { Resident } from "@/modules/catalog";

type Candidate = Pick<Resident, "level">;

/**
 * Who among the residents stands in the city of a player of this level (GDD
 * §12): first the ones the player will catch up with next, then the last ones
 * already left behind. The others are only in the list of neighbors.
 */
export function residentsInCity<T extends Candidate>(residents: readonly T[], playerLevel: number, places: number): T[] {
  const ahead = residents.filter(({ level }) => level > playerLevel).sort((a, b) => a.level - b.level);
  const behind = residents.filter(({ level }) => level <= playerLevel).sort((a, b) => b.level - a.level);
  return [...ahead, ...behind].slice(0, places);
}
