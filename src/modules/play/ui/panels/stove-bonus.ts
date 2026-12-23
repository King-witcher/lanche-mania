import { STOVE_LEVELS, type StoveLevel } from "@/modules/catalog";
import { formatPercent } from "../format";

/** "20% menos tempo no fogo e 30% mais porções"; null for the plain stove, which cooks as the catalog says. */
export function stoveBonus(level: StoveLevel): string | null {
  if (level === 0) return null;
  const { cookTime, servings } = STOVE_LEVELS[level];
  return `${formatPercent(1 - cookTime)} menos tempo no fogo e ${formatPercent(servings - 1)} mais porções`;
}
