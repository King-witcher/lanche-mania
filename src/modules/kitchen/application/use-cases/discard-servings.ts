import { discardServings as discard } from "../../domain/counter";
import { loadCounter } from "../load";
import type { KitchenDeps } from "../ports";

export type DiscardServingsInput = { playerId: string; counterId: string; now: Date };

export async function discardServings(
  { counters }: KitchenDeps,
  { playerId, counterId, now }: DiscardServingsInput,
): Promise<void> {
  const counter = await loadCounter(counters, playerId, counterId);
  await counters.save(playerId, [discard(counter)], now);
}
