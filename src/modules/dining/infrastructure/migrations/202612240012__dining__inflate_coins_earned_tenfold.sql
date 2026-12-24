-- Coins became ten times bigger (docs/decisions/economia.md, 2026-12-23).
update dining.dining_state set coins_earned_total = coins_earned_total * 10;
