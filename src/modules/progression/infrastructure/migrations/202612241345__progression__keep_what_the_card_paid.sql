-- The daily scratch card shows what each place already scratched paid. It
-- follows the level of that day, so it cannot be worked out later: it is kept
-- for the card in progress, in order (`[{ coins, premium }]`).
alter table progression.loyalty_cards
  add column card_rewards jsonb not null default '[]' check (jsonb_typeof(card_rewards) = 'array');

-- Cards already started: what the player received is in the ledger.
update progression.loyalty_cards c
   set card_rewards = coalesce(
         (select jsonb_agg(jsonb_build_object('coins', paid.coins, 'premium', paid.premium) order by paid.stamp)
            from (select split_part(ref, '_', 4)::integer as stamp,
                         coalesce(sum(amount) filter (where currency = 'coins'), 0) as coins,
                         coalesce(sum(amount) filter (where currency = 'premium'), 0) as premium
                    from economy.ledger_entries
                   where player_id = c.player_id
                     and reason = 'daily_stamp'
                     and split_part(ref, '_', 2) = ((c.stamps - 1) / 7 + 1)::text
                   group by 1) paid),
         '[]');
