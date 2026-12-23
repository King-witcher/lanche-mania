-- The seasoning the player put on the dish of a counter, and how many of its servings it
-- covers (GDD §4). From here on kitchen.pantry holds only what is still in the jars.
alter table kitchen.counters
  add column seasoning_key text,
  add column seasoned_servings integer not null default 0,
  add constraint counters_seasoned_within_servings check (seasoned_servings between 0 and servings),
  add constraint counters_seasoning_matches_servings check ((seasoned_servings = 0) = (seasoning_key is null));
