-- The chest: furniture the player owns but took off the room, to put back later
-- for free. Pieces of the same kind are identical, so only the amount matters.
-- A row stays with 0 after the last piece leaves.
create table cafe.stored_furniture (
  player_id      uuid not null references identity.users (id) on delete cascade,
  furniture_key  text not null,
  quantity       integer not null check (quantity >= 0),
  primary key (player_id, furniture_key)
);
