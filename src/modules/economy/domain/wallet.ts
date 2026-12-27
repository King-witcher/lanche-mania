import type { Currency } from "@/modules/catalog";

export type Balances = Record<Currency, number>;

/** `unseenRefund`: coins given back since the player was last told about it. Already in `coins`. */
export type Wallet = Balances & { unseenRefund: number };
