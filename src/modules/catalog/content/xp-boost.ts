import type { XpBoostPack } from "../types";

/** How much more XP a sale gives while a boost lasts (GDD §7). */
export const XP_BOOST_MULTIPLIER = 2;

/**
 * Double XP for the next servings sold, one pack a day whatever its size. Counted in
 * servings and not in hours: a whole day of it helps most who already plays all
 * day long. Checked by simulation (docs/decisions/progressao.md, 2026-12-22):
 * level 30 comes 8 to 27% sooner. The large one waits for level 8 because
 * before that it is worth half a level or more.
 */
export const XP_BOOST_PACKS: readonly XpBoostPack[] = [
  { key: "pequeno", name: "Pacote pequeno", unlockLevel: 3, servingsPerLevel: 15, price: { currency: "premium", amount: 3 } },
  { key: "grande", name: "Pacote grande", unlockLevel: 8, servingsPerLevel: 30, price: { currency: "premium", amount: 5 } },
];

/** Servings a pack covers when bought at `level`: it follows the hall, which grows with the level. */
export const xpBoostServings = ({ servingsPerLevel }: XpBoostPack, level: number): number => servingsPerLevel * level;
