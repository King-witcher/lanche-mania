import { STOVE_LEVELS, type Furniture } from "@/modules/catalog";
import { cx } from "../../theme";
import { formatPercent } from "../../format";

/** What a piece does besides looking good, better than the plain one: the reason to buy it, so it goes on the card. */
export function PieceBenefit({ furniture: { stove }, className }: { furniture: Furniture; className?: string }) {
  const gains = stove && stove.level > 0 ? stoveGains(stove.level) : [];
  if (gains.length === 0) return null;
  return (
    <p className={cx("flex flex-wrap gap-x-2 text-xs font-bold whitespace-nowrap text-[#1f7a55]", className)}>
      {gains.map((gain) => (
        <span key={gain}>{gain}</span>
      ))}
    </p>
  );
}

function stoveGains(level: keyof typeof STOVE_LEVELS): string[] {
  const { cookTime, servings } = STOVE_LEVELS[level];
  return [`−${formatPercent(1 - cookTime)} de tempo`, `+${formatPercent(servings - 1)} porções`];
}
