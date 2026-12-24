-- Every amount of coins in the game became ten times bigger, so small changes
-- fit in whole numbers (docs/decisions/economia.md, 2026-12-23). Prices grew
-- the same: what the player has still buys the same. Diamonds did not change.
-- The history goes along, or the balance would not match its own ledger.
update economy.wallets set coins = coins * 10;

update economy.ledger_entries
   set amount = amount * 10,
       balance_after = balance_after * 10
 where currency = 'coins';
