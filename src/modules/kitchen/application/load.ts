import { DomainError } from "@/shared/kernel";
import type { Counter } from "../domain/counter";
import type { Stove } from "../domain/stove";
import type { CounterRepository, StoveRepository } from "./ports";

export async function loadStove(
  stoves: StoveRepository,
  playerId: string,
  stoveId: string,
): Promise<Stove> {
  const stove = await stoves.find(playerId, stoveId);
  if (!stove) throw new DomainError("kitchen.stove_not_found", undefined, { stoveId });
  return stove;
}

export async function loadCounter(
  counters: CounterRepository,
  playerId: string,
  counterId: string,
): Promise<Counter> {
  const counter = await counters.find(playerId, counterId);
  if (!counter) throw new DomainError("kitchen.counter_not_found", undefined, { counterId });
  return counter;
}
