-- Coins and XP became ten times bigger (docs/decisions/economia.md, 2026-12-23).
-- The XP of each level grew the same, so nobody moves inside the level.
update progression.player_progress set xp = xp * 10;

-- The goal and the reward of a challenge are fixed when it is drawn.
update progression.challenges set reward_coins = reward_coins * 10;

update progression.challenges
   set goal = jsonb_set(goal, '{count}', to_jsonb((goal ->> 'count')::integer * 10)),
       progress = progress * 10
 where goal ->> 'type' = 'earn_coins';
