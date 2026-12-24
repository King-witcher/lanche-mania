-- Letters between neighbors (GDD §12): written from anywhere, kept in the
-- mailbox of whoever receives them. Only the recipient reads them.
create table social.letters (
  id            uuid primary key default uuidv7(),
  sender_id     uuid not null references identity.users (id) on delete cascade,
  recipient_id  uuid not null references identity.users (id) on delete cascade,
  body          text not null check (body <> ''),
  sent_at       timestamptz not null,
  read_at       timestamptz,
  check (sender_id <> recipient_id)
);

-- The mailbox, which every sync of its owner reads.
create index letters_recipient_idx on social.letters (recipient_id, sent_at desc);
-- How many of a sender's letters wait to be read; also serves deleting the sender (on delete cascade).
create index letters_sender_idx on social.letters (sender_id, recipient_id);
