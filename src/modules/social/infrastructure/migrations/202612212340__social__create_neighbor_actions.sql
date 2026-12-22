-- Log of what visitors did at neighbors' cafés (GDD §12): drives the rolling
-- 24 h limits (appetite, helps per host) and the host's "while you were away"
-- notices (seen_at).
create schema if not exists social;

create table social.neighbor_actions (
  id          uuid primary key default uuidv7(),
  visitor_id  uuid not null references identity.users (id) on delete cascade,
  host_id     uuid not null references identity.users (id) on delete cascade,
  kind        text not null check (kind in ('order', 'help_prep', 'help_clean')),
  recipe_key  text,
  servings    integer not null default 0 check (servings >= 0),
  -- What the host received for an order (coins and XP); 0 for helps.
  coins       integer not null default 0 check (coins >= 0),
  host_xp     integer not null default 0 check (host_xp >= 0),
  created_at  timestamptz not null,
  seen_at     timestamptz,
  check (visitor_id <> host_id),
  check ((kind = 'order') = (servings > 0 and recipe_key is not null))
);

-- Appetite: a visitor's orders in the last 24 h. Helps: per (visitor, host).
create index neighbor_actions_visitor_recent_idx
  on social.neighbor_actions (visitor_id, created_at desc);
create index neighbor_actions_visitor_host_recent_idx
  on social.neighbor_actions (visitor_id, host_id, created_at desc)
  where kind <> 'order';
-- Host notices: only the unseen rows.
create index neighbor_actions_host_unseen_idx
  on social.neighbor_actions (host_id, created_at)
  where seen_at is null;
