-- Two friends at the same café of the game see each other (GDD §12). Residents
-- have no account, so who visits one has the key of the catalog in place of the host.
-- `place` is what both kinds of café are looked up by. The host wins: the version still
-- on the air during the deploy knows only `host_id`, and leaves the old key behind.
alter table social.visits
  alter column host_id drop not null,
  add column resident_key text,
  add column place text generated always as (coalesce(host_id::text, resident_key)) stored,
  add constraint visits_somewhere check (host_id is not null or resident_key is not null);
create index visits_place_idx on social.visits (place);

-- The same for what is said there. Nobody comes back to read it: it is born heard.
alter table social.spoken_lines
  alter column host_id drop not null,
  add column resident_key text,
  add column place text generated always as (coalesce(host_id::text, resident_key)) stored,
  add constraint spoken_lines_somewhere check (num_nonnulls(host_id, resident_key) = 1);
create index spoken_lines_place_idx on social.spoken_lines (place, said_at desc);
