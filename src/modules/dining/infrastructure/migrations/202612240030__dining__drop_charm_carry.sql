-- Nobody pays double any more: the decor makes every customer pay a little more
-- (docs/decisions/decoracao.md, 2026-12-23), so there is no fraction to keep.
-- The column was never in a published version: no code on the air reads it.
alter table dining.dining_state drop column charm_carry;
