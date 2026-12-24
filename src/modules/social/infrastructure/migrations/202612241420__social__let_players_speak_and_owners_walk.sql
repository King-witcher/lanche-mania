-- Players walk around their own café too (GDD §12): the owner has a row like
-- any visitor, with themselves as the host.
alter table social.visits drop constraint visits_check;

-- The last thing they said there, shown over their head for a few seconds.
-- Only the last one: this is talk, not a log.
alter table social.visits
  add column said     text,
  add column said_at  timestamptz,
  add constraint visits_said_check check ((said is null) = (said_at is null));
