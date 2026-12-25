import type { StarVisit } from "../domain/star-visit";

export type DiningState = {
  playerId: string;
  reputation: number;
  starVisit: StarVisit;
  arrivalCarry: number;
  lastSimulatedAt: Date;
  customersServedTotal: number;
};

export type LastActive = { playerId: string; lastSimulatedAt: Date };

export type Waiter = { id: string; name: string; hiredAt: Date };

export interface DiningStateRepository {
  find(playerId: string): Promise<DiningState | undefined>;
  listLastActive(playerIds: readonly string[]): Promise<LastActive[]>;
  /** Returns false when the player already had a state (nothing written). */
  insertIfAbsent(state: DiningState, now: Date): Promise<boolean>;
  save(state: DiningState, now: Date): Promise<void>;
}

export interface WaiterRepository {
  listByPlayer(playerId: string): Promise<Waiter[]>;
  countByPlayer(playerId: string): Promise<number>;
  add(input: { playerId: string; name: string; hiredAt: Date }): Promise<Waiter>;
}

export type DiningDeps = {
  states: DiningStateRepository;
  waiters: WaiterRepository;
};
