-- Kitchen state of stoves and counters, keyed by the placed furniture id.
-- No FK to cafe tables on purpose: modules own their schemas and the play
-- module keeps a stove/counter row in step with its placed item.
create schema if not exists kitchen;

create table kitchen.stoves (
  placed_item_id      uuid primary key,
  player_id           uuid not null references identity.users (id) on delete cascade,
  recipe_key          text,
  prep_steps_done     integer not null default 0 check (prep_steps_done >= 0),
  cooking_started_at  timestamptz,
  ready_at            timestamptz,
  spoils_at           timestamptz,
  updated_at          timestamptz not null default now(),
  -- Cooking timestamps are all set together (or none), and only with a recipe.
  constraint stoves_cooking_times_together check (
    (cooking_started_at is null and ready_at is null and spoils_at is null)
    or (recipe_key is not null and cooking_started_at is not null
        and ready_at is not null and spoils_at is not null)
  )
);

create index stoves_player_id_idx on kitchen.stoves (player_id);

create table kitchen.counters (
  placed_item_id     uuid primary key,
  player_id          uuid not null references identity.users (id) on delete cascade,
  recipe_key         text,
  servings           integer not null default 0 check (servings >= 0),
  price_per_serving  integer not null default 0 check (price_per_serving >= 0),
  filled_at          timestamptz,
  updated_at         timestamptz not null default now(),
  -- An empty counter holds no dish; a counter with servings knows which dish.
  constraint counters_recipe_matches_servings check (
    (servings = 0 and recipe_key is null) or (servings > 0 and recipe_key is not null)
  )
);

create index counters_player_id_idx on kitchen.counters (player_id);
