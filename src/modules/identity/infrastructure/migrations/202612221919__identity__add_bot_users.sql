-- Players run by the server (GDD §12). The flag tells them from a person who
-- happens to have the same username, whose café the bot must never play.
alter table identity.users add column is_bot boolean not null default false;
