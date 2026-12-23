-- The café has a name of its own. Null: never named, so it goes by its owner's.
alter table cafe.cafes add column name text check (char_length(name) between 1 and 30);
