-- Neighbors a player starred (GDD §12): each one is guaranteed a lot in the
-- streets around the player's café.
create table social.favorites (
  player_id    uuid not null references identity.users (id) on delete cascade,
  neighbor_id  uuid not null references identity.users (id) on delete cascade,
  created_at   timestamptz not null,
  primary key (player_id, neighbor_id),
  check (player_id <> neighbor_id)
);

-- Serves deleting a player who is someone's favorite (on delete cascade).
create index favorites_neighbor_idx on social.favorites (neighbor_id);
