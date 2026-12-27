-- What players say out loud in a café (GDD §12). A line is shown over their head
-- and forgotten soon after; only what the owner has not heard yet waits for them.
-- Before, only the last line of each person was kept, in social.visits (`said`,
-- `said_at`): two in a row and the first was lost. Those columns stay for now,
-- because the version still on the air during the deploy writes to them.
create table social.spoken_lines (
  id          uuid primary key default uuidv7(),
  host_id     uuid not null references identity.users (id) on delete cascade,
  speaker_id  uuid not null references identity.users (id) on delete cascade,
  body        text not null check (body <> ''),
  said_at     timestamptz not null,
  -- By the owner of the café. Their own words are born heard.
  heard_at    timestamptz
);

-- Asked every second by everybody in the café.
create index spoken_lines_host_idx on social.spoken_lines (host_id, said_at desc);
-- For on delete cascade.
create index spoken_lines_speaker_idx on social.spoken_lines (speaker_id);

-- The game is open, but nobody has touched it for a while.
alter table social.visits add column is_away boolean not null default false;
