-- Presents the game itself gives (GDD §12), put here by hand: no player sent them. They carry a
-- signature in place of the sender, and may give the piece a name of its own.
alter table social.gifts
  alter column sender_id drop not null,
  add column signature text,
  add column piece_name text,
  add constraint gifts_sender_or_signature check ((sender_id is null) = (signature is not null)),
  add constraint gifts_piece_name_signed check (piece_name is null or signature is not null);
