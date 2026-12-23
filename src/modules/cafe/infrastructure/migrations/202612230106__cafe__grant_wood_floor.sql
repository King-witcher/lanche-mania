-- The wooden floor becomes the one everybody starts with, and the checkered one
-- goes on sale (docs/decisions/decoracao.md, 2026-12-23). Who already plays gets
-- the wooden floor too, and keeps the checkered one and whatever is in use.
insert into cafe.owned_surfaces (player_id, surface_key, acquired_at)
select player_id, 'piso_madeira', created_at from cafe.cafes
on conflict do nothing;
