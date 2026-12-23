-- The player can leave the café set to close by itself when the food on the
-- counters runs out (docs/GDD.md §6). Only an open café can be waiting to close.
alter table dining.dining_state
  add column closes_when_empty boolean not null default false,
  add constraint dining_state_closes_when_empty_only_open check (is_open or not closes_when_empty);
