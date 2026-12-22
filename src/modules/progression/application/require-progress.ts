import { DomainError } from "@/shared/kernel";
import type { XpState } from "../domain/levels";

export function requireProgress(state: XpState | null, playerId: string): XpState {
  if (!state) throw new DomainError("progression.not_initialized", undefined, { playerId });
  return state;
}
