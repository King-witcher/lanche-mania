import { DomainError } from "@/shared/kernel";
import { DiningError } from "../domain/errors";
import type { DiningState, DiningStateRepository } from "./ports";

export async function loadDiningState(
  states: DiningStateRepository,
  playerId: string,
): Promise<DiningState> {
  const state = await states.find(playerId);
  if (!state) throw new DomainError(DiningError.notInitialized, undefined, { playerId });
  return state;
}
