-- Presents between neighbors (GDD §12). One waits, wrapped, in the mailbox of whoever
-- gets it; only opening it puts the piece in their chest. The row stays, because
-- it is what says who gave each keepsake.
create table social.gifts (
  id              uuid primary key default uuidv7(),
  sender_id       uuid not null references identity.users (id) on delete cascade,
  recipient_id    uuid not null references identity.users (id) on delete cascade,
  furniture_key   text not null,
  -- '' when the present came without a word.
  note            text not null,
  sent_at         timestamptz not null,
  opened_at       timestamptz,
  -- When the sender heard that it was opened.
  sender_told_at  timestamptz,
  check (sender_id <> recipient_id)
);

-- The mailbox and the plaques, which every sync of their owner reads.
create index gifts_recipient_idx on social.gifts (recipient_id);
-- The sender's limits and news; also serves deleting the sender (on delete cascade).
create index gifts_sender_idx on social.gifts (sender_id);
-- Nobody piles presents up in a mailbox: one from each person waits at a time.
create unique index gifts_wrapped_idx on social.gifts (sender_id, recipient_id) where opened_at is null;
