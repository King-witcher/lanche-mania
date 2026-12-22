-- The door becomes a style of the café, like its floor and walls: bought
-- once (cafe.owned_surfaces) and swapped freely. Everyone starts with the
-- simple one. The default only fills existing rows: new cafés always say
-- which door they have (STARTING_STATE).
alter table cafe.cafes add column door_key text not null default 'porta_simples';
alter table cafe.cafes alter column door_key drop default;

insert into cafe.owned_surfaces (player_id, surface_key, acquired_at)
select player_id, 'porta_simples', created_at from cafe.cafes
on conflict do nothing;
