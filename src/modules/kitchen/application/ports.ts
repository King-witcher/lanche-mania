import type { Counter } from "../domain/counter";
import type { Pantry } from "../domain/pantry";
import type { Stove } from "../domain/stove";

/**
 * Every method is scoped by `playerId`, so one player can never read or
 * change another player's kitchen even with a guessed id.
 */
export interface StoveRepository {
  /** Idempotent: registering an already known stove does nothing. */
  register(playerId: string, stoveId: string): Promise<void>;
  find(playerId: string, stoveId: string): Promise<Stove | null>;
  listByPlayer(playerId: string): Promise<Stove[]>;
  save(playerId: string, stove: Stove, now: Date): Promise<void>;
  remove(playerId: string, stoveId: string): Promise<void>;
}

export interface CounterRepository {
  /** Idempotent: registering an already known counter does nothing. */
  register(playerId: string, counterId: string): Promise<void>;
  find(playerId: string, counterId: string): Promise<Counter | null>;
  /** Ordered by id (uuidv7 = placement order), which drives auto-picking. */
  listByPlayer(playerId: string): Promise<Counter[]>;
  save(playerId: string, counters: readonly Counter[], now: Date): Promise<void>;
  remove(playerId: string, counterId: string): Promise<void>;
}

export interface PantryRepository {
  find(playerId: string): Promise<Pantry>;
  save(playerId: string, pantry: Pantry, now: Date): Promise<void>;
}

export type KitchenDeps = {
  stoves: StoveRepository;
  counters: CounterRepository;
  pantries: PantryRepository;
};
