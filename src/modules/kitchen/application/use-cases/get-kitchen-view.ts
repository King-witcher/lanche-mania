import type { KitchenDeps } from "../ports";
import { toCounterView, toStoveView, type KitchenView } from "../views";

export async function getKitchenView(
  { stoves, counters }: KitchenDeps,
  playerId: string,
): Promise<KitchenView> {
  const [stoveList, counterList] = await Promise.all([
    stoves.listByPlayer(playerId),
    counters.listByPlayer(playerId),
  ]);
  return { stoves: stoveList.map(toStoveView), counters: counterList.map(toCounterView) };
}
