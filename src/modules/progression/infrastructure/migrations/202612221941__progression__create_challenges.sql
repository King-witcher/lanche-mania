-- Daily challenges, goals with a deadline and the ones launched by hand (GDD §7).
-- The goal and the reward are fixed when it is drawn: leveling up or changing
-- the catalog does not move the target. Rows stay as history: the next draws
-- avoid repeating the latest ones.
create table progression.challenges (
  id              uuid primary key default uuidv7(),
  player_id       uuid not null references identity.users (id) on delete cascade,
  track           text not null check (track in ('daily', 'timed', 'special')),
  size            text not null check (size in ('easy', 'medium', 'hard', 'timed')),
  -- Catalog key (CHALLENGES or SPECIAL_CHALLENGES), for the texts.
  challenge_key   text not null,
  -- ChallengeGoal of the catalog types: what to do, with everything filled in.
  goal            jsonb not null,
  reward_coins    integer not null check (reward_coins >= 0),
  reward_premium  integer not null check (reward_premium >= 0),
  progress        integer not null default 0 check (progress >= 0),
  -- What a goal about different things already counted (recipe keys, courses).
  seen            text[] not null default '{}',
  opened_at       timestamptz not null,
  ends_at         timestamptz not null check (ends_at > opened_at),
  completed_at    timestamptz,
  claimed_at      timestamptz,
  -- The deadline passed before it was done. A done one never expires.
  expired_at      timestamptz,
  check (claimed_at is null or completed_at is not null),
  check (expired_at is null or completed_at is null)
);

create index challenges_player_ends_idx on progression.challenges (player_id, ends_at desc);

-- Rewards waiting to be claimed and what is still running, whatever the date.
create index challenges_player_open_idx on progression.challenges (player_id)
 where claimed_at is null and expired_at is null;

-- One launched by hand is given only once to each player.
create unique index challenges_special_once_idx on progression.challenges (player_id, challenge_key)
 where track = 'special';
