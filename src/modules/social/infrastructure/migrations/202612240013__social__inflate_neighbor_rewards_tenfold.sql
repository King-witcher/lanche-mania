-- Coins and XP became ten times bigger (docs/decisions/economia.md, 2026-12-23):
-- what each visit paid, which the notices still show.
update social.neighbor_actions set coins = coins * 10, host_xp = host_xp * 10;
