-- The residents (GDD §12) are cafés of the game, with no account here: an order
-- at one of them has no host. It is still logged, because it takes from the same
-- appetite as the orders at the players' cafés. Nothing else happens there.
alter table social.neighbor_actions alter column host_id drop not null;
alter table social.neighbor_actions
  add constraint neighbor_actions_only_orders_without_host
  check (host_id is not null or (kind = 'order' and coins = 0 and host_xp = 0));
