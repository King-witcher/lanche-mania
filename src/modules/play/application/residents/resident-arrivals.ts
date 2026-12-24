import { RESIDENTS, RESIDENTS_AHEAD, type Resident } from "@/modules/catalog";

type Newcomer = Pick<Resident, "level">;

/**
 * Who among the residents already lives in the city of a player of this level,
 * in the order they moved in (GDD §12): the first `ahead` from the start, and
 * one more whenever the player catches up with somebody. Nobody ever leaves.
 */
export function residentsArrived<T extends Newcomer>(residents: readonly T[], playerLevel: number, ahead: number): T[] {
  const byLevel = [...residents].sort((a, b) => a.level - b.level);
  const caughtUp = byLevel.filter(({ level }) => level <= playerLevel).length;
  return byLevel.slice(0, caughtUp + ahead);
}

/** Who moved in between two levels of the player. */
export function newResidents(from: number, to: number): Resident[] {
  const already = residentsArrived(RESIDENTS, from, RESIDENTS_AHEAD).length;
  return residentsArrived(RESIDENTS, to, RESIDENTS_AHEAD).slice(already);
}
