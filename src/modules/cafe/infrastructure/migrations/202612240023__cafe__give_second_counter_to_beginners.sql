-- A new café now starts with two counters (docs/GDD.md §9). Whoever is still
-- below level 4, where the shop starts selling them, gets the second one in
-- the chest: only they know where it fits.
insert into cafe.stored_furniture as s (player_id, furniture_key, quantity)
select p.player_id, 'balcao_madeira', 1
  from progression.player_progress as p
 where p.level < 4
   and (select count(*) from cafe.placed_items as i where i.player_id = p.player_id and i.furniture_key like 'balcao%') < 2
on conflict (player_id, furniture_key) do update
   set quantity = s.quantity + 1;
