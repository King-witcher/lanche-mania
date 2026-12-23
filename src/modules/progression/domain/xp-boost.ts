import { MAX_LEVEL, XP_BOOST_MULTIPLIER, xpBoostServings, type XpBoostPack } from "@/modules/catalog";
import { DomainError } from "@/shared/kernel";
import { gameDay } from "./game-day";

/** Servings still to be sold with extra XP; null `boughtAt` before the first purchase. */
export type XpBoostState = { servingsLeft: number; boughtAt: Date | null };

export type SoldDish = { servings: number; xpPerServing: number };

/** One a day, whatever the pack; the day is the same as the loyalty card's. */
export function boughtBoostToday({ boughtAt }: XpBoostState, now: Date): boolean {
  return boughtAt !== null && gameDay(now) <= gameDay(boughtAt);
}

/** Adds to what is left: buying before the last one is over wastes nothing. */
export function buyBoost(
  state: XpBoostState,
  pack: XpBoostPack,
  level: number,
  now: Date,
): { servingsLeft: number; boughtAt: Date } {
  if (level < pack.unlockLevel) throw new DomainError("progression.boost_locked");
  if (level >= MAX_LEVEL) throw new DomainError("progression.boost_at_max_level");
  if (boughtBoostToday(state, now)) throw new DomainError("progression.boost_bought_today");
  return { servingsLeft: state.servingsLeft + xpBoostServings(pack, level), boughtAt: now };
}

/**
 * Splits the sales into those with extra XP and the rest. When the boost does not
 * cover them all (a night away), the dishes worth most XP go first: nobody
 * should have to plan the menu around it.
 */
export function boostSales<T extends SoldDish>(sales: readonly T[], servingsLeft: number): { sales: T[]; servingsLeft: number } {
  let left = servingsLeft;
  const split = [...sales]
    .sort((a, b) => b.xpPerServing - a.xpPerServing)
    .flatMap((sale) => {
      const boosted = Math.min(left, sale.servings);
      left -= boosted;
      return [
        { ...sale, servings: boosted, xpPerServing: sale.xpPerServing * XP_BOOST_MULTIPLIER },
        { ...sale, servings: sale.servings - boosted },
      ].filter(({ servings }) => servings > 0);
    });
  return { sales: split, servingsLeft: left };
}
