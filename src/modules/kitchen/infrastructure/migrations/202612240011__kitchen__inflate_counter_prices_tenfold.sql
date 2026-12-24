-- Coins became ten times bigger (docs/decisions/economia.md, 2026-12-23). The
-- food already on the counters was priced before that.
update kitchen.counters set price_per_serving = price_per_serving * 10;
