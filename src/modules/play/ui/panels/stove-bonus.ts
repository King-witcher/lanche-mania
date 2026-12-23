import { STOVE_LEVELS, type StoveLevel } from "@/modules/catalog";
import { formatPercent } from "../format";

/** "10% menos tempo no fogo e 5% mais porções"; null at level 1, which cooks as the menu says. */
export function stoveBonus(level: StoveLevel): string | null {
  if (level === 1) return null;
  const { cookTime, servings } = STOVE_LEVELS[level];
  return `${formatPercent(1 - cookTime)} menos tempo no fogo e ${formatPercent(servings - 1)} mais porções`;
}
