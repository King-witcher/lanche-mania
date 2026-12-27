import { createStore } from "../kit/store";

export const TICK_MS = 250;

export type ServerClock = {
  /** The server's time at this very moment: what a click decides with. */
  now: () => number;
  /** The time the screen is drawn at, the same for all of it. Moves on every `TICK_MS`. */
  tick: () => number;
  subscribe: (onTick: () => void) => () => void;
  /** Corrects itself with each answer: `sentAt` is when it was asked for, on this device's clock. */
  adopt: (serverNow: number, sentAt?: number) => void;
  /** Runs until the returned function is called. */
  start: () => () => void;
};

/**
 * Server-corrected clock for countdowns. The offset is re-estimated on every
 * snapshot, taking the request midpoint as the moment the server read its clock.
 * It stands still at `initialServerNow` until it starts: the browser's first
 * drawing has to be the one that came from the server.
 */
export function createServerClock(initialServerNow: number, localNow: () => number = Date.now): ServerClock {
  const drawnAt = createStore(initialServerNow);
  let offset: number | null = null;

  const now = () => (offset === null ? initialServerNow : localNow() + offset);
  const moveOn = () => drawnAt.set(now());

  return {
    now,
    tick: drawnAt.get,
    subscribe: drawnAt.subscribe,
    adopt(serverNow, sentAt) {
      const receivedAt = localNow();
      const localAtServerRead = sentAt === undefined ? receivedAt : (sentAt + receivedAt) / 2;
      offset = serverNow - localAtServerRead;
      moveOn();
    },
    start() {
      offset ??= initialServerNow - localNow();
      moveOn();
      const timer = setInterval(moveOn, TICK_MS);
      return () => clearInterval(timer);
    },
  };
}
