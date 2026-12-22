import type { Db } from "@/shared/db";
import type { DiningState, DiningStateRepository, LastActive } from "../application/ports";

// bigint columns arrive as strings from postgres.js.
type DiningStateRow = Omit<
  DiningState,
  "customersServedTotal" | "customersMissedTotal" | "coinsEarnedTotal"
> & {
  customersServedTotal: string;
  customersMissedTotal: string;
  coinsEarnedTotal: string;
};

export class SqlDiningStateRepository implements DiningStateRepository {
  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<DiningState | undefined> {
    const [row] = await this.db<DiningStateRow[]>`
      select player_id, reputation, reputation_floor, arrival_carry, last_simulated_at,
             customers_served_total, customers_missed_total, coins_earned_total
      from dining.dining_state
      where player_id = ${playerId}
    `;
    return row && toState(row);
  }

  async listLastActive(playerIds: readonly string[]): Promise<LastActive[]> {
    if (playerIds.length === 0) return [];
    return this.db<LastActive[]>`
      select player_id, last_simulated_at from dining.dining_state
       where player_id = any(${playerIds as string[]}::uuid[])
    `;
  }

  async insertIfAbsent(state: DiningState, now: Date): Promise<boolean> {
    const rows = await this.db`
      insert into dining.dining_state
        (player_id, reputation, reputation_floor, arrival_carry, last_simulated_at,
         customers_served_total, customers_missed_total, coins_earned_total, updated_at)
      values
        (${state.playerId}, ${state.reputation}, ${state.reputationFloor}, ${state.arrivalCarry}, ${state.lastSimulatedAt},
         ${state.customersServedTotal}, ${state.customersMissedTotal}, ${state.coinsEarnedTotal}, ${now})
      on conflict (player_id) do nothing
      returning player_id
    `;
    return rows.length > 0;
  }

  async save(state: DiningState, now: Date): Promise<void> {
    await this.db`
      update dining.dining_state set
        reputation = ${state.reputation},
        reputation_floor = ${state.reputationFloor},
        arrival_carry = ${state.arrivalCarry},
        last_simulated_at = ${state.lastSimulatedAt},
        customers_served_total = ${state.customersServedTotal},
        customers_missed_total = ${state.customersMissedTotal},
        coins_earned_total = ${state.coinsEarnedTotal},
        updated_at = ${now}
      where player_id = ${state.playerId}
    `;
  }
}

function toState(row: DiningStateRow): DiningState {
  return {
    ...row,
    customersServedTotal: Number(row.customersServedTotal),
    customersMissedTotal: Number(row.customersMissedTotal),
    coinsEarnedTotal: Number(row.coinsEarnedTotal),
  };
}
