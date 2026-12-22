-- Password login, server-side sessions and (future) external OAuth/OIDC accounts.
-- Secrets are never stored raw: passwords as scrypt hashes, session tokens as SHA-256.

create table identity.password_credentials (
  user_id        uuid primary key references identity.users (id) on delete cascade,
  password_hash  text not null,
  updated_at     timestamptz not null default now()
);

create table identity.sessions (
  id            text primary key, -- sha256 hex of the cookie token
  user_id       uuid not null references identity.users (id) on delete cascade,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  last_seen_at  timestamptz not null default now()
);

create index sessions_user_id_idx on identity.sessions (user_id);

-- One row per linked login provider (discord, google, custom OIDC...).
create table identity.external_accounts (
  provider             text not null,
  provider_account_id  text not null,
  user_id              uuid not null references identity.users (id) on delete cascade,
  created_at           timestamptz not null default now(),
  primary key (provider, provider_account_id)
);

create index external_accounts_user_id_idx on identity.external_accounts (user_id);
