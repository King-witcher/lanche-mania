import { Memo, type Db } from "@/shared/db";
import type { DiningState, DiningStateRepository, LastActive } from "../application/ports";

// bigint columns arrive as strings from postgres.js.
type DiningStateRow = Omit<
  DiningState,
  "opening" | "starVisit" | "customersServedTotal" | "customersMissedTotal"
> & {
  isOpen: boolean;
  reopenedAt: Date | null;
  closesWhenEmpty: boolean;
  starStreakMinutes: number;
  lastStarVisitAt: Date | null;
  customersServedTotal: string;
  customersMissedTotal: string;
};

export class SqlDiningStateRepository implements DiningStateRepository {
  private readonly states = new Memo<DiningState | undefined>();

  constructor(private readonly db: Db) {}

  async find(playerId: string): Promise<DiningState | undefined> {
    return this.states.read(playerId, async () => {
      const [row] = await this.db<DiningStateRow[]>`
        select player_id, is_open, reopened_at, closes_when_empty, reputation, reputation_floor, arrival_carry, last_simulated_at,
               star_streak_minutes, last_star_visit_at, customers_served_total, customers_missed_total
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
         star_streak_minutes, last_star_visit_at, customers_served_total, customers_missed_total, updated_at)
      values
        (${state.playerId}, ${state.opening.isOpen}, ${dateOf(state.opening.reopenedAtMs)}, ${state.opening.closesWhenEmpty}, ${state.reputation}, ${state.reputationFloor}, ${state.arrivalCarry}, ${state.lastSimulatedAt},
         ${state.starVisit.streakMinutes}, ${dateOf(state.starVisit.lastAtMs)}, ${state.customersServedTotal}, ${state.customersMissedTotal}, ${now})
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
        reopened_at = ${dateOf(state.opening.reopenedAtMs)},
        closes_when_empty = ${state.opening.closesWhenEmpty},
        reputation = ${state.reputation},
        reputation_floor = ${state.reputationFloor},
        arrival_carry = ${state.arrivalCarry},
        last_simulated_at = ${state.lastSimulatedAt},
        star_streak_minutes = ${state.starVisit.streakMinutes},
        last_star_visit_at = ${dateOf(state.starVisit.lastAtMs)},
        customers_served_total = ${state.customersServedTotal},
        customers_missed_total = ${state.customersMissedTotal},
        updated_at = ${now}
      where player_id = ${state.playerId}
    `;
    this.states.set(state.playerId, state);
  }
}

const dateOf = (ms: number | null) => (ms === null ? null : new Date(ms));

function toState({ isOpen, reopenedAt, closesWhenEmpty, starStreakMinutes, lastStarVisitAt, ...row }: DiningStateRow): DiningState {
  return {
    ...row,
    opening: { isOpen, reopenedAtMs: reopenedAt?.getTime() ?? null, closesWhenEmpty },
    starVisit: { streakMinutes: starStreakMinutes, lastAtMs: lastStarVisitAt?.getTime() ?? null },
    customersServedTotal: Number(row.customersServedTotal),
    customersMissedTotal: Number(row.customersMissedTotal),
  };
}
