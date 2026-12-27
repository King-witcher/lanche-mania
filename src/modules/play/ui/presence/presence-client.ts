import type { PresenceResult, StrollTarget } from "../../application/contracts/presence";

const URL = "/play/presence";
/** A request lost in a network change must not stop the next ones. */
const TIMEOUT_MS = 5_000;

/** Nothing new: they are still there. */
export type PlayerNews = { target?: StrollTarget } | { say: string };

/** Who keeps track of the people at a café. */
export type PresenceLink = {
  /** Answers with who is at that café; null without an answer. */
  send: (news: PlayerNews) => Promise<PresenceResult | null>;
  /** Works also while the page is being closed. */
  leave: () => void;
};

/** The server, at the café of a player. */
export const serverPresence = (hostId: string): PresenceLink => ({
  send: (news) => request({ method: "POST", body: JSON.stringify({ hostId, ...news }) }),
  leave: () => void fetch(URL, { method: "POST", body: JSON.stringify({ hostId, leaving: true }), keepalive: true }).catch(() => null),
});

async function request(init: RequestInit): Promise<PresenceResult | null> {
  try {
    const response = await fetch(URL, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? ((await response.json()) as PresenceResult) : null;
  } catch {
    return null;
  }
}
