import type { KitchenDeps } from "../ports";

export type ApplianceKind = "stove" | "counter";

export type RegisterApplianceInput = {
  playerId: string;
  placedItemId: string;
  kind: ApplianceKind;
};

/** Called by `play` whenever a stove or counter piece of furniture is placed. */
export async function registerAppliance(
  { stoves, counters }: KitchenDeps,
  { playerId, placedItemId, kind }: RegisterApplianceInput,
): Promise<void> {
  const repository = kind === "stove" ? stoves : counters;
  await repository.register(playerId, placedItemId);
}
