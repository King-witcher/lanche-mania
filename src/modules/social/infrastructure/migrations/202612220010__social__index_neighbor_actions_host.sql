-- Serves deleting a player (on delete cascade by host_id) and any per-host
-- history; the only host index so far is the partial "unseen" one.
create index neighbor_actions_host_idx on social.neighbor_actions (host_id, created_at desc);

-- Helps never carry money, XP or a dish.
alter table social.neighbor_actions
  add constraint neighbor_actions_help_has_no_payload
  check (kind = 'order' or (coins = 0 and host_xp = 0 and recipe_key is null));
