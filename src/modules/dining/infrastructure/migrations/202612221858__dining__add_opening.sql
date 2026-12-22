-- The player can close the café (docs/GDD.md §6): nobody comes while it is
-- closed. After opening again the flow comes back little by little, so the hall
-- needs to know since when. Null for a café that never closed.
alter table dining.dining_state
  add column is_open     boolean not null default true,
  add column reopened_at timestamptz;
