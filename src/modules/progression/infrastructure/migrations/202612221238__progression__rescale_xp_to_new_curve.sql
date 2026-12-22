-- The XP curve grew past level 4: 8 × (N² − 1) became 8 × (N² − 1) + 8 × (N − 4)³
-- (docs/decisions.md, 2026-12-22). Levels are stored and never go down, so
-- players keep theirs; this moves their XP to the same point of the level in
-- the new curve. Otherwise it would sit below the level they already have.
with progress as (
  select player_id,
         level,
         least(1, greatest(0, (xp - 8 * (level ^ 2 - 1)) / (8 * (2 * level + 1)))) as fraction
    from progression.player_progress
   where level between 5 and 29
)
update progression.player_progress as p
   set xp = 8 * (g.level ^ 2 - 1) + 8 * (g.level - 4) ^ 3
          + floor(least(0.99, g.fraction) * (8 * (2 * g.level + 1) + 8 * ((g.level - 3) ^ 3 - (g.level - 4) ^ 3)))
  from progress as g
 where g.player_id = p.player_id;

-- Level 30 is the last one: just reach its new threshold.
update progression.player_progress
   set xp = greatest(xp, 8 * (30 ^ 2 - 1) + 8 * 26 ^ 3)
 where level = 30;
