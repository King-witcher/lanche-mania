-- The character (catalog, by key) who stands for the player in the scene.
-- Null: never chose one, so the game picks one from their id.
alter table identity.users add column avatar_key text;
