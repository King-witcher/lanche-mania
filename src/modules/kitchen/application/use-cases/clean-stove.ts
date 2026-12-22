import { clean } from "../../domain/stove";
import { loadStove } from "../load";
import type { KitchenDeps } from "../ports";

export type CleanStoveInput = { playerId: string; stoveId: string; now: Date };

export async function cleanStove(
  { stoves }: KitchenDeps,
  { playerId, stoveId, now }: CleanStoveInput,
): Promise<void> {
  const stove = await loadStove(stoves, playerId, stoveId);
  await stoves.save(playerId, clean(stove, now), now);
}
