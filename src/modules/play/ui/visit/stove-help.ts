import { stoveStatusAt, type StoveView } from "@/modules/kitchen/client";

export type StoveHelp = "prep" | "clean";

const HELP_LABEL: Record<StoveHelp, string> = { prep: "Ajudar", clean: "Limpar" };

/** What a visitor can do at this stove now; null when only the host can act on it (GDD §12). */
export function stoveHelpAt(stove: StoveView, nowMs: number): StoveHelp | null {
  const status = stoveStatusAt(stove, nowMs);
  if (status === "preparing") return "prep";
  if (status === "spoiled") return "clean";
  return null;
}

/** Text of the call drawn over each stove that takes help, by stove id. */
export function stoveCallsAt(stoves: readonly StoveView[], nowMs: number): Record<string, string> {
  const calls: Record<string, string> = {};
  for (const stove of stoves) {
    const help = stoveHelpAt(stove, nowMs);
    if (help) calls[stove.id] = HELP_LABEL[help];
  }
  return calls;
}
