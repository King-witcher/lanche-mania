import type { Price } from "@/modules/catalog";
import type { WalletView } from "@/modules/economy/client";

/** UI hint only: the server is the one that debits and may still refuse. */
export function canAfford(wallet: WalletView, price: Price): boolean {
  return (price.currency === "coins" ? wallet.coins : wallet.premium) >= price.amount;
}
