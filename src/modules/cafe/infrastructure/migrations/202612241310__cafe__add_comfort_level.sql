-- Comfort of the whole house (docs/GDD.md §6): 0 until the first level is bought.
alter table cafe.cafes
  add column comfort_level integer not null default 0 check (comfort_level >= 0);
