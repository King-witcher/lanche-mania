-- The richest collections got cheaper, and comfort became a longer ladder of
-- smaller steps (docs/decisions/decoracao.md, 2026-12-25). Whoever paid the old
-- prices gets the difference back once. Runs before the comfort levels change,
-- and once, so the amounts live here.
with furniture_refunds (furniture_key, amount) as (
  values ('cadeira_gala', 11000),
         ('cadeira_jardim', 15000),
         ('cadeira_classica', 27000),
         ('mesa_gala', 30000),
         ('mesa_jardim', 42000),
         ('mesa_classica', 80000),
         ('balcao_gala', 90000),
         ('balcao_classico', 280000),
         ('cafeteira_cobre', 100000),
         ('relogio_pendulo', 150000),
         ('piano_armario', 150000),
         ('fonte_pedra', 175000),
         ('xicara_ouro', 250000),
         ('espelho_gala', 40000),
         ('relogio_sol', 60000),
         ('fogao_esmaltado', 75000),
         ('fogao_esmaltado_2', 75000),
         ('fogao_esmaltado_3', 75000),
         ('fogao_gala', 93000),
         ('fogao_gala_2', 93000),
         ('fogao_gala_3', 93000)
), counters_since (player_id, furniture_key, quantity) as (
  -- economy__refund_counter_stations already gave back all but 1,500 coins of
  -- each of these bought before it: only the ones bought later are owed.
  select l.player_id, l.ref, count(*)
    from economy.ledger_entries as l
   where l.reason = 'furniture_purchase'
     and l.ref in ('balcao_gala', 'balcao_classico')
     and not exists (select 1
                       from economy.ledger_entries as s
                      where s.player_id = l.player_id
                        and s.reason = 'station_refund'
                        and s.created_at >= l.created_at)
   group by l.player_id, l.ref
), surface_refunds (surface_key, model_key, amount) as (
  -- One refund for each model, whichever of its colors came first. The ones bought on their own come below.
  values ('porta_indiana', 'porta_indiana', 60000),
         ('porta_entalhada', 'porta_entalhada', 175000),
         ('porta_jardim', 'porta_jardim', 225000),
         ('porta_palacio', 'porta_palacio', 550000),
         ('piso_taco', 'piso_taco', 75000),
         ('piso_lajota', 'piso_lajota', 100000),
         ('piso_lajota_cinza', 'piso_lajota', 100000),
         ('piso_lajota_areia', 'piso_lajota', 100000),
         ('piso_granilite', 'piso_granilite', 150000),
         ('piso_granilite_menta', 'piso_granilite', 150000),
         ('piso_granilite_grafite', 'piso_granilite', 150000),
         ('piso_marmore', 'piso_marmore', 200000),
         ('piso_colmeia', 'piso_colmeia', 250000),
         ('piso_colmeia_azul', 'piso_colmeia', 250000),
         ('piso_colmeia_rosa', 'piso_colmeia', 250000),
         ('piso_calcada', 'piso_calcada', 275000),
         ('piso_marchetaria', 'piso_marchetaria', 325000),
         ('piso_mosaico', 'piso_mosaico', 400000),
         ('piso_marmore_xadrez', 'piso_marmore_xadrez', 425000),
         ('piso_marmore_xadrez_vinho', 'piso_marmore_xadrez', 425000),
         ('piso_marmore_xadrez_preto', 'piso_marmore_xadrez', 425000),
         ('piso_marmore_xadrez_verde', 'piso_marmore_xadrez', 425000),
         ('piso_marmore_xadrez_azul', 'piso_marmore_xadrez', 425000),
         ('parede_arcos', 'parede_arcos', 75000),
         ('parede_arcos_turquesa', 'parede_arcos', 75000),
         ('parede_arcos_oliva', 'parede_arcos', 75000),
         ('parede_azulejo', 'parede_azulejo', 125000),
         ('parede_ripada', 'parede_ripada', 175000),
         ('parede_ripada_nogueira', 'parede_ripada', 175000),
         ('parede_ripada_preto', 'parede_ripada', 175000),
         ('parede_jardim_vertical', 'parede_jardim_vertical', 225000),
         ('parede_jardim_vertical_madeira', 'parede_jardim_vertical', 225000),
         ('parede_ipes', 'parede_ipes', 300000),
         ('parede_palacio', 'parede_palacio', 450000),
         ('parede_palacio_verde', 'parede_palacio', 450000)
), comfort_refunds (comfort_level, amount) as (
  -- Everything paid: the levels that take their place are given (see cafe__turn_comfort_into_a_ladder).
  values (1, 1500000),
         (2, 7500000)
), owed as (
  -- `least` ignores the null of every piece that is not one of those counters.
  select o.player_id, least(o.quantity, c.quantity)::integer * r.amount as amount
    from (select player_id, furniture_key, sum(quantity) as quantity
            from (select player_id, furniture_key, 1 as quantity from cafe.placed_items
                  union all
                  select player_id, furniture_key, quantity from cafe.stored_furniture where quantity > 0) as pieces
           group by player_id, furniture_key) as o
    join furniture_refunds as r using (furniture_key)
    left join counters_since as c using (player_id, furniture_key)
   where o.furniture_key not in ('balcao_gala', 'balcao_classico')
      or c.quantity > 0
  union all
  select player_id, amount
    from (select distinct o.player_id, r.model_key, r.amount
            from cafe.owned_surfaces as o
            join surface_refunds as r using (surface_key)) as models
  union all
  -- Another color, bought on its own, cost a fifth of the first; some came for free, and the ledger tells them apart.
  select l.player_id, r.amount / 5
    from economy.ledger_entries as l
    join surface_refunds as r on r.surface_key = l.ref and -l.amount = r.amount * 2 / 5
   where l.reason = 'surface_purchase'
  union all
  select c.player_id, r.amount
    from cafe.cafes as c
    join comfort_refunds as r using (comfort_level)
), totals as (
  select player_id, sum(amount)::integer as amount
    from owed
   group by player_id
), credited as (
  update economy.wallets as w
     set coins = w.coins + t.amount, updated_at = now()
    from totals as t
   where w.player_id = t.player_id
  returning w.player_id, t.amount, w.coins
)
insert into economy.ledger_entries (player_id, currency, amount, balance_after, reason, created_at)
select player_id, 'coins', amount, coins, 'price_refund', now()
  from credited;
