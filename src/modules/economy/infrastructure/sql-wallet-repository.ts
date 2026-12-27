import type { Currency } from "@/modules/catalog";
import type { Db } from "@/shared/db";
import type { BalanceChange, CreditEntry, WalletRepository } from "../application/ports";
import type { LedgerEntryView } from "../application/views";
import type { Balances, Wallet } from "../domain/wallet";

// postgres.js returns bigint columns as strings; balances stay far below 2^53.
type WalletRow = { coins: string; premium: number; unseenRefund: string };
type LedgerRow = Omit<LedgerEntryView, "balanceAfter" | "createdAt"> & {
  balanceAfter: string;
  createdAt: Date;
};

export class SqlWalletRepository implements WalletRepository {
  constructor(private readonly db: Db) {}

  async createIfMissing(playerId: string, balances: Balances, now: Date): Promise<void> {
    await this.db`
      with created as (
        insert into economy.wallets (player_id, coins, premium, updated_at)
        values (${playerId}, ${balances.coins}, ${balances.premium}, ${now})
        on conflict (player_id) do nothing
        returning player_id, coins, premium
      )
      insert into economy.ledger_entries
        (player_id, currency, amount, balance_after, reason, created_at)
      select player_id, 'coins', coins, coins, 'start', ${now}::timestamptz
        from created where coins > 0
      union all
      select player_id, 'premium', premium, premium, 'start', ${now}::timestamptz
        from created where premium > 0
    `;
  }

  async find(playerId: string): Promise<Wallet | null> {
    const [row] = await this.db<WalletRow[]>`
      select coins, premium, unseen_refund from economy.wallets where player_id = ${playerId}
    `;
    return row ? { coins: Number(row.coins), premium: row.premium, unseenRefund: Number(row.unseenRefund) } : null;
  }

  async clearUnseenRefund(playerId: string, now: Date): Promise<void> {
    await this.db`
      update economy.wallets
         set unseen_refund = 0, updated_at = ${now}
       where player_id = ${playerId} and unseen_refund > 0
    `;
  }

  credit(change: BalanceChange): Promise<number | null> {
    return this.applyChange(change, change.amount);
  }

  /** One statement, like `applyChange`. Each row's `balance_after` is the final balance minus what the rows after it add. */
  async creditAll(playerId: string, entries: readonly CreditEntry[], now: Date): Promise<boolean> {
    const totalOf = (currency: Currency) =>
      entries.filter((entry) => entry.currency === currency).reduce((sum, { amount }) => sum + amount, 0);
    const rows = await this.db`
      with updated as (
        update economy.wallets
           set coins = coins + ${totalOf("coins")}::bigint,
               premium = premium + ${totalOf("premium")}::integer,
               updated_at = ${now}
         where player_id = ${playerId}
        returning player_id, coins, premium
      ), entries as (
        select e.*, sum(amount) over (partition by currency order by nth desc) - amount as added_after
          from unnest(
                 ${entries.map(({ currency }) => currency)}::text[],
                 ${entries.map(({ amount }) => amount)}::integer[],
                 ${entries.map(({ reason }) => reason)}::text[],
                 ${entries.map(({ ref }) => ref)}::text[]
               ) with ordinality as e (currency, amount, reason, ref, nth)
      )
      insert into economy.ledger_entries
        (player_id, currency, amount, balance_after, reason, ref, created_at)
      select player_id, currency, amount,
             case currency when 'coins' then coins else premium end - added_after,
             reason, ref, ${now}::timestamptz
        from updated cross join entries
       order by nth
      returning id
    `;
    return rows.length > 0;
  }

  debit(change: BalanceChange): Promise<number | null> {
    return this.applyChange(change, -change.amount);
  }

  async recentLedger(playerId: string, limit: number): Promise<LedgerEntryView[]> {
    const rows = await this.db<LedgerRow[]>`
      select id, currency, amount, balance_after, reason, ref, created_at
        from economy.ledger_entries
       where player_id = ${playerId}
       order by created_at desc, id desc
       limit ${limit}
    `;
    return rows.map((row) => ({
      ...row,
      balanceAfter: Number(row.balanceAfter),
      createdAt: row.createdAt.getTime(),
    }));
  }

  /**
   * One statement: the guarded update (balance never below zero) and the
   * ledger row succeed or fail together. No row back = wallet missing or
   * insufficient balance.
   */
  private async applyChange(change: BalanceChange, signedAmount: number): Promise<number | null> {
    // Safe: `currency` is the typed union "coins" | "premium", escaped as an identifier.
    const column = this.db(change.currency);
    const [row] = await this.db<{ balanceAfter: string }[]>`
      with updated as (
        update economy.wallets
           set ${column} = ${column} + ${signedAmount}::bigint,
               updated_at = ${change.now}
         where player_id = ${change.playerId}
           and ${column} + ${signedAmount}::bigint >= 0
        returning player_id, ${column} as balance
      )
      insert into economy.ledger_entries
        (player_id, currency, amount, balance_after, reason, ref, created_at)
      select player_id, ${change.currency}::text, ${signedAmount}::integer, balance,
             ${change.reason}::text, ${change.ref}::text, ${change.now}::timestamptz
        from updated
      returning balance_after
    `;
    return row ? Number(row.balanceAfter) : null;
  }
}
