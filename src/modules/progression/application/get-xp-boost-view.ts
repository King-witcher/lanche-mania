import { boughtBoostToday } from "../domain/xp-boost";
import type { ProgressionDeps } from "./ports";
import type { XpBoostView } from "./views";

export async function getXpBoostView({ progress }: ProgressionDeps, playerId: string, now: Date): Promise<XpBoostView> {
  const state = await progress.findXpBoost(playerId);
  return { servingsLeft: state.servingsLeft, boughtToday: boughtBoostToday(state, now) };
}
