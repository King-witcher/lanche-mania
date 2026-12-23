import type { PresenceResult, StrollTarget } from "../../application/presence";

const URL = "/play/presence";
/** A request lost in a network change must not stop the next ones. */
const TIMEOUT_MS = 5_000;

/** Who is at the player's own café; null without an answer. */
export async function askPresence(): Promise<PresenceResult | null> {
  return request({ cache: "no-store" });
}

export async function sendNews(hostId: string, target?: StrollTarget): Promise<PresenceResult | null> {
  return request({ method: "POST", body: JSON.stringify({ hostId, target }) });
}

/** Works also while the page is being closed. */
export function sayGoodbye(hostId: string): void {
  void fetch(URL, { method: "POST", body: JSON.stringify({ hostId, leaving: true }), keepalive: true }).catch(() => null);
}

async function request(init: RequestInit): Promise<PresenceResult | null> {
  try {
    const response = await fetch(URL, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? ((await response.json()) as PresenceResult) : null;
  } catch {
    return null;
  }
}
