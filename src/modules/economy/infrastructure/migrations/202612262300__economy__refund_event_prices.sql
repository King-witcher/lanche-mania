-- The pieces of an event used to cost more from level 15 on, and now cost the same
-- at any level (docs/decisions/decoracao.md, 2026-12-26). Whoever paid more gets the
-- difference back once. The amounts live here because this runs once.
-- `unseen_refund` keeps what the player was not told about yet: the game shows it
-- once, in any browser, and sets it back to 0.
alter table economy.wallets
  add column unseen_refund bigint not null default 0 check (unseen_refund >= 0);

with event_prices (piece_key, price) as (
  -- The sleigh is paid in Diamonds and never changed.
  values ('pilha_presentes', 2000),
         ('arvore_natal', 6000),
         ('guirlanda_natal', 3000),
         ('meias_natal', 5000),
         ('pisca_pisca', 2500),
         ('poltrona_papai_noel', 15000),
         ('porta_natal', 25000)
), owed as (
  -- Sold pieces too: selling always gave back half of the fixed price, so the rest is still owed.
  select l.player_id, sum(-l.amount - p.price)::integer as amount
    from economy.ledger_entries as l
    join event_prices as p on p.piece_key = l.ref
   where l.reason in ('furniture_purchase', 'surface_purchase')
     and l.currency = 'coins'
     and -l.amount > p.price
   group by l.player_id
), credited as (
  update economy.wallets as w
     set coins = w.coins + o.amount,
         unseen_refund = o.amount,
         updated_at = now()
    from owed as o
   where w.player_id = o.player_id
  returning w.player_id, o.amount, w.coins
)
insert into economy.ledger_entries (player_id, currency, amount, balance_after, reason, ref, created_at)
select player_id, 'coins', amount, coins, 'price_refund', 'natal', now()
  from credited;
