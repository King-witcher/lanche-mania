-- Every action of the player reads this table first. Holding it until the whole
-- series commits keeps the old code from selling, buying or levelling up with
-- one half of the numbers ten times bigger. First of the series, so it waits
-- for the actions in progress without holding anything they need.
lock table progression.player_progress in access exclusive mode;
