/**
 * Whether somebody is at this screen, by the only sign a browser gives: the
 * mouse, a finger or a key. Reading leaves no trace, so silence is never
 * proof that they left; it only means there is no proof they are here.
 */
const INPUTS = ["pointermove", "pointerdown", "wheel", "keydown"] as const;
/** Long enough for whoever is just watching the hall. */
const AWAY_AFTER_MS = 2 * 60_000;

let lastAt: number | null = null;

/** The last time they touched the page, on its own clock (`performance.now()`). Opening it counts. */
export function lastInputAt(): number {
  if (lastAt === null) {
    lastAt = performance.now();
    const touch = () => {
      lastAt = performance.now();
    };
    // Kept while the page is open: a single one for everybody who asks.
    for (const input of INPUTS) window.addEventListener(input, touch, { capture: true, passive: true });
    // Coming back to the tab is a sign too.
    document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && touch());
  }
  return lastAt;
}

export const isAwayNow = (): boolean => performance.now() - lastInputAt() > AWAY_AFTER_MS;
