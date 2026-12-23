import { stoveStatusAt, type StoveView } from "@/modules/kitchen/client";

/** A visitor can only clean a spoiled dish; everything else is up to the host (GDD §12). */
export function takesHelpAt(stove: StoveView, nowMs: number): boolean {
  return stoveStatusAt(stove, nowMs) === "spoiled";
}

/** Text of the call drawn over each stove that takes help, by stove id. */
export function stoveCallsAt(stoves: readonly StoveView[], nowMs: number): Record<string, string> {
  return Object.fromEntries(stoves.filter((stove) => takesHelpAt(stove, nowMs)).map(({ id }) => [id, "Limpar"]));
}
