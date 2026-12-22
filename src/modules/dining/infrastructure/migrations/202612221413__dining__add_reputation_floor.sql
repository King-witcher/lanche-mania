-- An empty counter may take at most 1 star (docs/GDD.md §6). The hall is
-- simulated in many small windows, so the lowest value allowed while the food
-- is out must survive between them. Null while customers are finding food.
alter table dining.dining_state
  add column reputation_floor double precision
    check (reputation_floor between 0 and 100);
