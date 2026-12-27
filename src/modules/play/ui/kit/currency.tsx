import type { Currency, Price } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { cx } from "../theme";

export function CurrencyIcon({ currency, className = "size-5" }: { currency: Currency; className?: string }) {
  return <span aria-hidden className={cx("gm-icon", currency === "coins" ? "gm-icon-coin" : "gm-icon-diamond", className)} />;
}

export function currencyName(currency: Currency, amount: number): string {
  if (currency === "coins") return amount === 1 ? "moeda" : "moedas";
  return amount === 1 ? "Diamante" : "Diamantes";
}

export function PriceTag({ currency, amount }: { currency: Currency; amount: number }) {
  if (amount === 0) return <span className="font-semibold text-[#1f7a55]">Grátis</span>;
  return (
    <span className="inline-flex items-center gap-1 align-bottom font-bold tabular-nums" title={`${formatCoins(amount)} ${currencyName(currency, amount)}`}>
      <CurrencyIcon currency={currency} />
      {formatCoins(amount)}
      <span className="sr-only">{currencyName(currency, amount)}</span>
    </span>
  );
}

/** For what is paid in more than one currency. */
export function PriceTags({ prices }: { prices: readonly Price[] }) {
  return (
    <span className="inline-flex flex-wrap items-center justify-center gap-x-2 align-bottom">
      {prices.map((price) => (
        <PriceTag key={price.currency} {...price} />
      ))}
    </span>
  );
}
