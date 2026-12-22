create schema if not exists progression;

create table progression.player_progress (
  player_id   uuid primary key references identity.users (id) on delete cascade,
  xp          integer not null default 0 check (xp >= 0),
  level       integer not null default 1 check (level >= 1),
  updated_at  timestamptz not null
);

-- A row exists only once the mission is active (its `requires` was claimed).
-- mission_key references catalog content (MISSIONS), not a table.
create table progression.mission_progress (
  player_id     uuid not null references identity.users (id) on delete cascade,
  mission_key   text not null,
  progress      integer not null default 0 check (progress >= 0),
  activated_at  timestamptz not null,
  completed_at  timestamptz,
  claimed_at    timestamptz,
  primary key (player_id, mission_key),
  check (claimed_at is null or completed_at is not null)
);
