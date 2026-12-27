import { takeServings } from "../../domain/counter";
import { loadCounter } from "../load";
import type { KitchenDeps } from "../ports";

export type ServeNeighborInput = { playerId: string; counterId: string; servings: number; now: Date };

/** A neighbor pays the menu price (GDD §12), so the servings without seasoning go first. */
export async function serveNeighbor(
  { counters }: KitchenDeps,
  { playerId, counterId, servings, now }: ServeNeighborInput,
): Promise<void> {
  const counter = await loadCounter(counters, playerId, counterId);
  await counters.save(playerId, [takeServings(counter, servings, "plain")], now);
}
