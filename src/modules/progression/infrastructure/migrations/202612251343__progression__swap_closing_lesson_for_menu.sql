-- The café can no longer be closed (docs/decisions/salao.md, 2026-12-25). Its
-- lesson gives way to one about the menu, at the same point of the path:
-- whoever already did it, or was past it, is not sent back to the lessons.
-- A copy and not a rename: the version still serving during the release looks
-- for the old key, and without it would give that lesson and its reward again.
insert into progression.mission_progress (player_id, mission_key, progress, activated_at, completed_at, claimed_at)
select player_id, 'tem_para_todo_gosto', case when completed_at is null then 0 else 3 end, activated_at, completed_at, claimed_at
  from progression.mission_progress
 where mission_key = 'antes_de_sair'
on conflict (player_id, mission_key) do nothing;

-- Without customers who leave hungry, "in a row" is the same as serving them.
-- Only the ones open now: from here on those two ask for a varied menu, so
-- what is left of the old ones takes the texts of two that ask for customers.
update progression.challenges
   set goal = jsonb_set(goal, '{type}', '"serve_customers"'),
       challenge_key = case challenge_key when 'casa_farta' then 'fila_na_calcada' else 'casa_movimentada' end
 where goal ->> 'type' = 'serve_in_a_row'
   and claimed_at is null
   and expired_at is null;
