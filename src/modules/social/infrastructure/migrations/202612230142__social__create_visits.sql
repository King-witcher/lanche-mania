-- Who is at a neighbor's café right now, and their last walk there (GDD §12).
-- One row per visitor: nobody is in two cafés at once. A row not renewed for a
-- few seconds (`seen_at`) means they left without saying so.
create table social.visits (
  visitor_id  uuid primary key references identity.users (id) on delete cascade,
  host_id     uuid not null references identity.users (id) on delete cascade,
  -- Tiles of the walk, one step apart, from where it started to where it ends: [{"x": 1, "y": 8}, ...]
  path        jsonb not null check (jsonb_typeof(path) = 'array' and jsonb_array_length(path) > 0),
  started_at  timestamptz not null,
  seen_at     timestamptz not null,
  check (visitor_id <> host_id)
);

create index visits_host_idx on social.visits (host_id);
