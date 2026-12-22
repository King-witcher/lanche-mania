import type { Currency } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";

/** Placeholder currency marks drawn with CSS (no emoji, no external art). */
export function CurrencyIcon({ currency }: { currency: Currency }) {
  return currency === "coins" ? (
    <span aria-hidden className="inline-block size-3.5 rounded-full bg-[#e9a93b] ring-2 ring-[#c98a1f]" />
  ) : (
    <span aria-hidden className="inline-block size-3 rotate-45 rounded-[3px] bg-[#f5d04c] ring-2 ring-[#c9a227]" />
  );
}

export function currencyName(currency: Currency, amount: number): string {
  if (currency === "coins") return amount === 1 ? "moeda" : "moedas";
  return amount === 1 ? "Grão de Ouro" : "Grãos de Ouro";
}

export function PriceTag({ currency, amount, short = false }: { currency: Currency; amount: number; short?: boolean }) {
  if (amount === 0) return <span className="font-semibold text-[#1f7a55]">Grátis</span>;
  return (
    <span className="inline-flex items-center gap-1 font-semibold tabular-nums" title={`${formatCoins(amount)} ${currencyName(currency, amount)}`}>
      <CurrencyIcon currency={currency} />
      {formatCoins(amount)}
      {!short && <span className="sr-only">{currencyName(currency, amount)}</span>}
    </span>
  );
}
