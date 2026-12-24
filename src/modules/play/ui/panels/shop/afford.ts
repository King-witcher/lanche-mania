import type { Price } from "@/modules/catalog";
import { formatCoins, type WalletView } from "@/modules/economy/client";
import { currencyName } from "../../hud/currency";

/** UI hint only: the server is the one that debits and may still refuse. */
export function canAfford(wallet: WalletView, ...prices: Price[]): boolean {
  return missing(wallet, prices).length === 0;
}

/** "Faltam 1.000 moedas e 3 Diamantes." */
export function missingText(wallet: WalletView, prices: readonly Price[]): string {
  const short = missing(wallet, prices);
  const amounts = short.map(({ currency, amount }) => `${formatCoins(amount)} ${currencyName(currency, amount)}`);
  return `${short[0]?.amount === 1 ? "Falta" : "Faltam"} ${amounts.join(" e ")}.`;
}

function missing({ coins, premium }: WalletView, prices: readonly Price[]): Price[] {
  return prices
    .map(({ currency, amount }) => ({ currency, amount: amount - (currency === "coins" ? coins : premium) }))
    .filter(({ amount }) => amount > 0);
}
