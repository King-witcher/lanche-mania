import { normalizeCafeName } from "../domain";
import type { CafeDeps } from "./ports";

export type RenameCafeInput = { playerId: string; name: string; now: Date };

/** Any name the owner likes, also one another café already has. Empty: back to going by the owner's name. */
export async function renameCafe({ cafes }: Pick<CafeDeps, "cafes">, { playerId, name, now }: RenameCafeInput): Promise<void> {
  await cafes.updateName(playerId, normalizeCafeName(name), now);
}
