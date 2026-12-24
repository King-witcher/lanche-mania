import { STOVE_LEVELS, type Furniture } from "@/modules/catalog";
import { cx } from "../../theme";
import { formatPercent } from "../../format";

/** What a piece does besides looking good, better than the plain one: the reason to buy it, so it goes on the card. */
export function PieceBenefit({ furniture: { stove, stationSeats }, className }: { furniture: Furniture; className?: string }) {
  const gains = stationSeats ? [stationText(stationSeats)] : stove && stove.level > 0 ? stoveGains(stove.level) : [];
  if (gains.length === 0) return null;
  return (
    <p className={cx("flex flex-wrap gap-x-2 text-xs font-bold whitespace-nowrap text-[#1f7a55]", className)}>
      {gains.map((gain) => (
        <span key={gain}>{gain}</span>
      ))}
    </p>
  );
}

export const stationText = (seats: number) => `Aparador: +${seats} ${seats === 1 ? "lugar" : "lugares"}`;

function stoveGains(level: keyof typeof STOVE_LEVELS): string[] {
  const { cookTime, servings } = STOVE_LEVELS[level];
  return [`−${formatPercent(1 - cookTime)} de tempo`, `+${formatPercent(servings - 1)} porções`];
}
