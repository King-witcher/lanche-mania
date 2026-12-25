-- Furniture no longer makes a room worth more for being dearer: that part of
-- the income moved to a ladder of comfort levels (docs/decisions/decoracao.md,
-- 2026-12-25). So that nobody loses customers overnight, every café gets for
-- free the ones its owner's level already unlocks. Runs once, so the levels
-- that unlock them live here.
update cafe.cafes as c
   set comfort_level = unlocked.steps
  from (select p.player_id, count(s.unlock_level)::integer as steps
          from progression.player_progress as p
          left join (values (12), (15), (18), (20), (25), (28), (31), (34), (37), (40), (43), (46), (49), (52), (55), (58)) as s (unlock_level)
            on s.unlock_level <= p.level
         group by p.player_id) as unlocked
 where unlocked.player_id = c.player_id;
