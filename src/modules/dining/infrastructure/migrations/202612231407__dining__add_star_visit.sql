-- A café that stays open with 5 stars for some hours earns a visit
-- (docs/GDD.md §6). The minutes stop at the goal, where the visit is earned and
-- waits for the player; the last visit sets when the next one may come.
alter table dining.dining_state
  add column star_streak_minutes integer not null default 0,
  add column last_star_visit_at timestamptz,
  add constraint dining_state_star_streak_minutes_not_negative check (star_streak_minutes >= 0);
