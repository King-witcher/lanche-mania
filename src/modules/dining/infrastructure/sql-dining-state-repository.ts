import { Memo, type Db } from "@/shared/db";
import type { DiningState, DiningStateRepository, LastActive } from "../application/ports";

// bigint columns arrive as strings from postgres.js.
type DiningStateRow = Omit<
  DiningState,
  "opening" | "customersServedTotal" | "customersMissedTotal" | "coinsEarnedTotal"
> & {
  isOpen: boolean;
  reopenedAt: Date | null;
  closesWhenEmpty: boolean;
  customersServedTotal: string;
  customersMissedTotal: string;
  coinsEarnedTotal: string;
};

export class SqlDiningStateRepository implements DiningStateRepository {
  private readonly states = new Memo<DiningState | undefined>();

  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<DiningState | undefined> {
    return this.states.read(playerId, async () => {
      const [row] = await this.db<DiningStateRow[]>`
        select player_id, is_open, reopened_at, closes_when_empty, reputation, reputation_floor, arrival_carry, last_simulated_at,
               customers_served_total, customers_missed_total, coins_earned_total
        from dining.dining_state
        where player_id = ${playerId}
      `;
      return row && toState(row);
    });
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
        (player_id, is_open, reopened_at, closes_when_empty, reputation, reputation_floor, arrival_carry, last_simulated_at,
         customers_served_total, customers_missed_total, coins_earned_total, updated_at)
      values
        (${state.playerId}, ${state.opening.isOpen}, ${reopenedAt(state)}, ${state.opening.closesWhenEmpty}, ${state.reputation}, ${state.reputationFloor}, ${state.arrivalCarry}, ${state.lastSimulatedAt},
         ${state.customersServedTotal}, ${state.customersMissedTotal}, ${state.coinsEarnedTotal}, ${now})
      on conflict (player_id) do nothing
      returning player_id
    `;
    this.states.forget(state.playerId);
    return rows.length > 0;
  }

  async save(state: DiningState, now: Date): Promise<void> {
    await this.db`
      update dining.dining_state set
        is_open = ${state.opening.isOpen},
        reopened_at = ${reopenedAt(state)},
        closes_when_empty = ${state.opening.closesWhenEmpty},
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
    this.states.forget(state.playerId);
  }
}

const reopenedAt = ({ opening }: DiningState) => (opening.reopenedAtMs === null ? null : new Date(opening.reopenedAtMs));

function toState({ isOpen, reopenedAt, closesWhenEmpty, ...row }: DiningStateRow): DiningState {
  return {
    ...row,
    opening: { isOpen, reopenedAtMs: reopenedAt?.getTime() ?? null, closesWhenEmpty },
    customersServedTotal: Number(row.customersServedTotal),
    customersMissedTotal: Number(row.customersMissedTotal),
    coinsEarnedTotal: Number(row.coinsEarnedTotal),
  };
}
