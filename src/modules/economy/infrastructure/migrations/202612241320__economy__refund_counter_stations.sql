-- Counters lost their station ("aparador"), which let a waiter look after more
-- seats (docs/decisions/salao.md, 2026-12-24). Whoever has one, in the room or
-- in the chest, keeps it and gets back what it cost above the plain
-- balcao_moderno (1,500 coins). Runs once, so the amounts live here.
with refunds (furniture_key, amount) as (
  values ('balcao_marmore', 6000 - 1500),
         ('balcao_retro', 10000 - 1500),
         ('balcao_industrial', 12000 - 1500),
         ('balcao_indiano', 18000 - 1500),
         ('balcao_gala', 120000 - 1500),
         ('balcao_classico', 350000 - 1500)
), owned as (
  select player_id, furniture_key, 1 as quantity from cafe.placed_items
  union all
  select player_id, furniture_key, quantity from cafe.stored_furniture
), totals as (
  select o.player_id, sum(o.quantity * r.amount)::integer as amount
    from owned as o
    join refunds as r using (furniture_key)
   where o.quantity > 0
   group by o.player_id
), credited as (
  update economy.wallets as w
     set coins = w.coins + t.amount, updated_at = now()
    from totals as t
   where w.player_id = t.player_id
  returning w.player_id, t.amount, w.coins
)
insert into economy.ledger_entries (player_id, currency, amount, balance_after, reason, created_at)
select player_id, 'coins', amount, coins, 'station_refund', now()
  from credited;
