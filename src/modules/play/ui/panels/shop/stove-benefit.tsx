import { STOVE_LEVELS, type Furniture } from "@/modules/catalog";
import { formatPercent } from "../../format";

/** What a stove cooks better than the plain one: the reason to buy it, so it goes on the card. */
export function StoveBenefit({ furniture: { stove } }: { furniture: Furniture }) {
  if (!stove || stove.level === 0) return null;
  const { cookTime, servings } = STOVE_LEVELS[stove.level];
  return (
    <p className="mb-2 flex flex-wrap justify-center gap-x-2 text-xs font-bold whitespace-nowrap text-[#1f7a55]">
      <span>−{formatPercent(1 - cookTime)} de tempo</span>
      <span>+{formatPercent(servings - 1)} porções</span>
    </p>
  );
}
