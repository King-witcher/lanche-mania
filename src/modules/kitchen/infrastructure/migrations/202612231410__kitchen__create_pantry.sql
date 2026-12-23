-- What the player bought to use up in the kitchen (GDD §4): for a seasoning, the
-- servings still to be sold with it; for a potion, how many are left. The keys come
-- from the catalog. A row stays at 0 once used up, ready for the next purchase.
create table kitchen.pantry (
  player_id   uuid not null references identity.users (id) on delete cascade,
  supply_key  text not null,
  quantity    integer not null check (quantity >= 0),
  updated_at  timestamptz not null default now(),
  primary key (player_id, supply_key)
);

-- The potion used on the dish of this stove: only one per batch. Null while the stove is empty.
alter table kitchen.stoves
  add column potion_key text,
  add constraint stoves_potion_needs_dish check (potion_key is null or recipe_key is not null);
