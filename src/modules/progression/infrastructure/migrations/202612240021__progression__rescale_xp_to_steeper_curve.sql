-- The cubic part of the XP curve went from 80 to 100 × (N − 4)³
-- (docs/decisions/progressao.md, 2026-12-23). Players keep their level and
-- the same point of its bar: this moves their XP to that point of the new
-- curve. From level 4 on: up to there both curves are the same.
with thresholds as (
  select player_id,
         xp,
         80 * (level ^ 2 - 1) as base,
         80 * ((level + 1) ^ 2 - 1) as next_base,
         (level - 4) ^ 3 as cube,
         (level - 3) ^ 3 as next_cube
    from progression.player_progress
   where level >= 4
), progress as (
  select player_id,
         base + 100 * cube as starts_at,
         next_base + 100 * next_cube - base - 100 * cube as length,
         least(1, greatest(0, (xp - base - 80 * cube) / (next_base + 80 * next_cube - base - 80 * cube))) as fraction
    from thresholds
)
update progression.player_progress as p
   set xp = g.starts_at + floor(least(0.99, g.fraction) * g.length / 10) * 10
  from progress as g
 where g.player_id = p.player_id;

-- XP and coins just grew tenfold (202612240010 to 202612240014). A server still
-- running the code from before would read the new XP on the old curve and
-- hand out levels that never go away. With the column under another name it
-- fails instead, until the new code takes over.
alter table progression.player_progress rename column xp to total_xp;
