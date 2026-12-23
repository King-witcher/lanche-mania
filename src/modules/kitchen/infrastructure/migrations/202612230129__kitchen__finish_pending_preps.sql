-- Prep steps left the game: a dish now cooks as soon as it is chosen. A dish caught
-- halfway was already paid for, and SQL does not know the catalog's times, so it
-- becomes ready now, with 30 h to be served.
-- prep_steps_done stays, unused: the deployed version still reads it until the next deploy.
update kitchen.stoves set
  cooking_started_at = now(),
  ready_at = now(),
  spoils_at = now() + interval '30 hours',
  updated_at = now()
where recipe_key is not null and ready_at is null;
