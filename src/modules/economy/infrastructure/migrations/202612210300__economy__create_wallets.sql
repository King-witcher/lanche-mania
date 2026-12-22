-- Wallet balances + append-only ledger. Every balance change writes one
-- ledger row in the same statement (see SqlWalletRepository).
create schema if not exists economy;

create table economy.wallets (
  player_id   uuid primary key references identity.users (id) on delete cascade,
  coins       bigint not null check (coins >= 0),
  premium     integer not null check (premium >= 0),
  updated_at  timestamptz not null
);

create table economy.ledger_entries (
  id             uuid primary key default uuidv7(),
  player_id      uuid not null references identity.users (id) on delete cascade,
  currency       text not null check (currency in ('coins', 'premium')),
  -- Signed: credits are positive, debits negative.
  amount         integer not null check (amount <> 0),
  balance_after  bigint not null check (balance_after >= 0),
  reason         text not null,
  ref            text,
  created_at     timestamptz not null
);

create index ledger_entries_player_created_idx
  on economy.ledger_entries (player_id, created_at desc);
