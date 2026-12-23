-- Double XP bought with Diamantes (GDD §7): the servings still to be sold with it
-- and the last purchase, since only one a day is allowed. No row until the first one.
create table progression.xp_boosts (
  player_id      uuid primary key references identity.users (id) on delete cascade,
  servings_left  integer not null check (servings_left >= 0),
  bought_at      timestamptz not null
);
