import type { PresenceResult, StrollTarget } from "../../application/contracts/presence";

const URL = "/play/presence";
/** A request lost in a network change must not stop the next ones. */
const TIMEOUT_MS = 5_000;

/** Without a `target`, they are still there. `heard`: the lines they read since the last news. */
export type PlayerNews = { target?: StrollTarget; isAway?: boolean; heard?: readonly string[] } | { say: string; lineId: string };

/** Who keeps track of the people at a café. */
export type PresenceLink = {
  /** Answers with who is at that café; null without an answer. */
  send: (news: PlayerNews) => Promise<PresenceResult | null>;
  /** Works also while the page is being closed. */
  leave: () => void;
  /** They went to another tab: nobody is looking at the game. */
  lookAway: () => void;
};

export const serverPresence = (hostId: string): PresenceLink => ({
  send: (news) => request({ method: "POST", body: JSON.stringify({ hostId, ...news }) }),
  leave: () => tell({ hostId, leaving: true }),
  lookAway: () => tell({ hostId, isAway: true, hasJustLeft: true }),
});

/** Nobody waits for the answer: the page may be gone by then. */
const tell = (news: object): void => void fetch(URL, { method: "POST", body: JSON.stringify(news), keepalive: true }).catch(() => null);

async function request(init: RequestInit): Promise<PresenceResult | null> {
  try {
    const response = await fetch(URL, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok ? ((await response.json()) as PresenceResult) : null;
  } catch {
    return null;
  }
}
