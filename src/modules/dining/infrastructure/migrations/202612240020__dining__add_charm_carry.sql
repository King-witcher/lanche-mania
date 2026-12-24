-- Some customers fall in love with the room and pay double, at a steady rate
-- that follows the decor (docs/GDD.md §6). Like the arrivals, the fraction of
-- the next one is kept between syncs.
alter table dining.dining_state
  add column charm_carry double precision not null default 0
    check (charm_carry >= 0 and charm_carry < 1);
