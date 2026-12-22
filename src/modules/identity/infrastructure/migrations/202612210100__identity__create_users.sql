-- Players are identified by identity.users.id everywhere (player_id).
create schema if not exists identity;

create table identity.users (
  id            uuid primary key default uuidv7(),
  username      text not null,
  display_name  text not null,
  created_at    timestamptz not null default now()
);

create unique index users_username_lower_key on identity.users (lower(username));
