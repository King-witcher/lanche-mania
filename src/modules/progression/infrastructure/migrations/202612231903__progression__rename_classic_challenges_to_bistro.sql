-- The pieces that were the Clássica collection are now the Bistrô, and Clássica
-- became the richest one (docs/decisions/decoracao.md, 2026-12-23). Challenges
-- save the collection they ask for: without this, one that is open would ask
-- for pieces the player cannot buy yet.
update progression.challenges
   set goal = jsonb_set(goal, '{line}', '"bistro"')
 where goal ->> 'type' = 'line_pieces'
   and goal ->> 'line' = 'classica';
