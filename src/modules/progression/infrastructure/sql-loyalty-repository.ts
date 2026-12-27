import { Memo, type Db } from "@/shared/db";
import type { LoyaltyRepository } from "../application/ports";
import type { LoyaltyState } from "../domain/loyalty";

export class SqlLoyaltyRepository implements LoyaltyRepository {
  private readonly cards = new Memo<LoyaltyState>();

  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<LoyaltyState> {
    return this.cards.read(playerId, async () => {
      const [row] = await this.db<LoyaltyState[]>`
        select stamps, last_stamped_at, card_rewards from progression.loyalty_cards where player_id = ${playerId}
      `;
      return row ?? { stamps: 0, lastStampedAt: null, cardRewards: [] };
    });
  }

  async save(playerId: string, { stamps, lastStampedAt, cardRewards }: LoyaltyState & { lastStampedAt: Date }): Promise<void> {
    await this.db`
      insert into progression.loyalty_cards (player_id, stamps, last_stamped_at, card_rewards)
      values (${playerId}, ${stamps}, ${lastStampedAt}, ${this.db.json(cardRewards)})
      on conflict (player_id) do update
         set stamps = excluded.stamps, last_stamped_at = excluded.last_stamped_at,
             card_rewards = excluded.card_rewards
    `;
    this.cards.set(playerId, { stamps, lastStampedAt, cardRewards });
  }
}
