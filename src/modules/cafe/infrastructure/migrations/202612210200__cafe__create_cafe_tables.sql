-- The player's café layout: size tier, surfaces and placed furniture.
-- Furniture/surface keys reference the static catalog (code), so there is
-- no FK for them; the only cross-schema FK is player_id -> identity.users.
create schema if not exists cafe;

create table cafe.cafes (
  player_id       uuid primary key references identity.users (id) on delete cascade,
  expansion_tier  integer not null default 0 check (expansion_tier >= 0),
  floor_key       text not null,
  wall_key        text not null,
  created_at      timestamptz not null,
  updated_at      timestamptz not null
);

create table cafe.placed_items (
  id             uuid primary key default uuidv7(),
  player_id      uuid not null references identity.users (id) on delete cascade,
  furniture_key  text not null,
  x              integer not null check (x >= 0),
  y              integer not null check (y >= 0),
  rotation       smallint not null default 0 check (rotation in (0, 90, 180, 270)),
  placed_at      timestamptz not null
);

create index placed_items_player_id_idx on cafe.placed_items (player_id);

create table cafe.owned_surfaces (
  player_id    uuid not null references identity.users (id) on delete cascade,
  surface_key  text not null,
  acquired_at  timestamptz not null,
  primary key (player_id, surface_key)
);
