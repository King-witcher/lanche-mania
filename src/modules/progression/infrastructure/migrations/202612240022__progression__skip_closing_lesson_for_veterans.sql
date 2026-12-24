-- "Antes de sair" (level 2) joined the missions that teach the game. While one
-- of those is open the player has no challenges, so whoever is already past
-- level 2 gets it as done, without the reward.
insert into progression.mission_progress (player_id, mission_key, progress, activated_at, completed_at, claimed_at)
select player_id, 'antes_de_sair', 1, updated_at, updated_at, updated_at
  from progression.player_progress
 where level >= 3
on conflict (player_id, mission_key) do nothing;
