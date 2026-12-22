-- Everything the player did since the start, by event. A mission reads these
-- totals when it becomes active, so what was done before it still counts.
create table progression.event_tallies (
  player_id   uuid not null references identity.users (id) on delete cascade,
  event_type  text not null,
  -- What the event was about (recipe key, furniture kind); '' when nothing.
  subject     text not null default '',
  total       integer not null check (total >= 0),
  primary key (player_id, event_type, subject)
);

-- One-off backfill for existing players, from the history other modules keep.

insert into progression.event_tallies (player_id, event_type, total)
select player_id, 'customers_served', customers_served_total
  from dining.dining_state
 where customers_served_total > 0;

insert into progression.event_tallies (player_id, event_type, total)
select player_id, 'waiter_hired', count(*)
  from economy.ledger_entries
 where reason = 'waiter_hire'
 group by player_id;

insert into progression.event_tallies (player_id, event_type, subject, total)
select l.player_id, 'furniture_bought', f.kind, count(*)
  from economy.ledger_entries l
  join (values
         ('fogao_simples', 'stove'), ('fogao_industrial', 'stove'),
         ('balcao_madeira', 'counter'), ('balcao_marmore', 'counter'),
         ('mesa_quadrada', 'table'), ('mesa_redonda', 'table'),
         ('cadeira_madeira', 'chair'), ('cadeira_estofada', 'chair'),
         ('vaso_planta', 'decor'), ('luminaria_piso', 'decor'),
         ('estante_livros', 'decor'), ('jukebox', 'decor'), ('aquario', 'decor')
       ) as f (furniture_key, kind) on f.furniture_key = l.ref
 where l.reason = 'furniture_purchase'
 group by l.player_id, f.kind;

insert into progression.event_tallies (player_id, event_type, total)
select player_id, 'decor_placed', total
  from progression.event_tallies
 where event_type = 'furniture_bought' and subject = 'decor';

-- Approximation: the history has dishes started, not served. Dishes still on a
-- stove are left out because they count when served; discarded ones are not known.
insert into progression.event_tallies (player_id, event_type, subject, total)
select started.player_id, 'recipe_cooked', started.recipe_key, started.total - coalesce(cooking.total, 0)
  from (select player_id, ref as recipe_key, count(*) as total
          from economy.ledger_entries
         where reason = 'recipe_cost' and ref is not null
         group by player_id, ref) started
  left join (select player_id, recipe_key, count(*) as total
               from kitchen.stoves
              where recipe_key is not null
              group by player_id, recipe_key) cooking using (player_id, recipe_key)
 where started.total > coalesce(cooking.total, 0);
