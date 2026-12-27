import { boughtBoostToday } from "../domain/xp-boost";
import type { ProgressionDeps } from "./ports";
import type { XpBoostView } from "./views";

export async function getXpBoostView({ boosts }: Pick<ProgressionDeps, "boosts">, playerId: string, now: Date): Promise<XpBoostView> {
  const state = await boosts.find(playerId);
  return { servingsLeft: state.servingsLeft, boughtToday: boughtBoostToday(state, now) };
}
