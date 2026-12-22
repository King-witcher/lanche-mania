import type { Currency } from "@/modules/catalog";
import { formatCoins } from "@/modules/economy/client";
import { cx } from "../theme";

export function CurrencyIcon({ currency, className = "size-5" }: { currency: Currency; className?: string }) {
  return <span aria-hidden className={cx("gm-icon", currency === "coins" ? "gm-icon-coin" : "gm-icon-bean", className)} />;
}

export function currencyName(currency: Currency, amount: number): string {
  if (currency === "coins") return amount === 1 ? "moeda" : "moedas";
  return amount === 1 ? "Grão de Ouro" : "Grãos de Ouro";
}

export function PriceTag({ currency, amount, short = false }: { currency: Currency; amount: number; short?: boolean }) {
  if (amount === 0) return <span className="font-semibold text-[#1f7a55]">Grátis</span>;
  return (
    <span className="inline-flex items-center gap-1 align-bottom font-bold tabular-nums" title={`${formatCoins(amount)} ${currencyName(currency, amount)}`}>
      <CurrencyIcon currency={currency} />
      {formatCoins(amount)}
      {!short && <span className="sr-only">{currencyName(currency, amount)}</span>}
    </span>
  );
}
