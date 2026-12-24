-- A visitor may give the café five stars (GDD §12): one more kind of action in
-- the log that drives the 24 h limits and the host's notices. Like a help, it
-- carries no money, XP or dish.
alter table social.neighbor_actions drop constraint neighbor_actions_kind_check;
alter table social.neighbor_actions
  add constraint neighbor_actions_kind_check check (kind in ('order', 'help_prep', 'help_clean', 'rating'));
