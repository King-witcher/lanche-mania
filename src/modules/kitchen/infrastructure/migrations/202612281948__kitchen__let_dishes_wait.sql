-- A ready dish no longer spoils: it waits on the stove for as long as the player wants, so
-- a stove only needs to know when the dish started and when it is ready.
-- spoils_at stays, unused: the deployed version still reads and writes it until the next deploy.
alter table kitchen.stoves
  drop constraint stoves_cooking_times_together,
  add constraint stoves_cooking_times_together check (
    (cooking_started_at is null and ready_at is null)
    or (recipe_key is not null and cooking_started_at is not null and ready_at is not null)
  );
