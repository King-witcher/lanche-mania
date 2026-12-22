-- Dining hall: per-player simulation state (customers, reputation) and hired waiters.
create schema if not exists dining;

create table dining.dining_state (
  player_id               uuid primary key references identity.users (id) on delete cascade,
  reputation              double precision not null check (reputation between 0 and 100),
  -- Fractional customers not yet arrived; carried between simulations so no one is lost.
  arrival_carry           double precision not null default 0
                            check (arrival_carry >= 0 and arrival_carry < 1),
  last_simulated_at       timestamptz not null,
  customers_served_total  bigint not null default 0 check (customers_served_total >= 0),
  customers_missed_total  bigint not null default 0 check (customers_missed_total >= 0),
  coins_earned_total      bigint not null default 0 check (coins_earned_total >= 0),
  updated_at              timestamptz not null default now()
);

create table dining.waiters (
  id         uuid primary key default uuidv7(),
  player_id  uuid not null references identity.users (id) on delete cascade,
  name       text not null,
  hired_at   timestamptz not null
);

create index waiters_player_id_idx on dining.waiters (player_id);
