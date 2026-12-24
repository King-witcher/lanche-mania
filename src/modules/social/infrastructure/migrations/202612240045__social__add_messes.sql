-- A visitor may clean a mess at the café (GDD §12). Messes are not saved: they
-- come out of the clock, one per slot of time. Only which slots were cleaned is,
-- in the same log that drives the limits and the host's notices.
alter table social.neighbor_actions add column mess_slot integer;

alter table social.neighbor_actions drop constraint neighbor_actions_kind_check;
alter table social.neighbor_actions
  add constraint neighbor_actions_kind_check check (kind in ('order', 'help_prep', 'help_clean', 'help_mess', 'rating')),
  add constraint neighbor_actions_mess_has_slot check ((kind = 'help_mess') = (mess_slot is not null));

-- Nobody cleans the same mess twice; also finds the ones already cleaned at a café.
create unique index neighbor_actions_mess_idx
  on social.neighbor_actions (host_id, mess_slot)
  where mess_slot is not null;
