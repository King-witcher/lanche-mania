-- The player's daily stamps (GDD §7). Only the total is kept: which card it is
-- and what a stamp pays come from the catalog. No row until the first stamp.
create table progression.loyalty_cards (
  player_id        uuid primary key references identity.users (id) on delete cascade,
  stamps           integer not null check (stamps > 0),
  last_stamped_at  timestamptz not null
);
