import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { nowReader, sameContent } from "./now-reader";
import { createServerClock, TICK_MS } from "./server-clock";

/** The server is this much ahead of the device. */
const AHEAD = 10_000;

describe("createServerClock", () => {
  beforeEach(() => void vi.useFakeTimers({ now: 1_000 }));
  afterEach(() => void vi.useRealTimers());

  it("stands still until it starts, and then follows the server's time", () => {
    const clock = createServerClock(1_000 + AHEAD);
    vi.advanceTimersByTime(300);
    expect([clock.now(), clock.tick()]).toEqual([1_000 + AHEAD, 1_000 + AHEAD]);

    const stop = clock.start();
    vi.advanceTimersByTime(TICK_MS + 100);
    // A click sees the exact time; the screen, the one of the last tick.
    expect(clock.now()).toBe(1_000 + AHEAD + TICK_MS + 100);
    expect(clock.tick()).toBe(1_000 + AHEAD + TICK_MS);
    stop();
  });

  it("keeps the right time while stopped, and shows it as soon as it starts again", () => {
    const clock = createServerClock(1_000 + AHEAD);
    clock.start()();
    vi.advanceTimersByTime(60_000);
    clock.start()();
    expect(clock.tick()).toBe(61_000 + AHEAD);
  });

  it("takes the middle of the request as the moment the server read its clock, and tells who listens", () => {
    const clock = createServerClock(0);
    const onTick = vi.fn();
    const leave = clock.subscribe(onTick);
    vi.setSystemTime(2_000);
    clock.adopt(50_000, 1_600);
    expect(clock.now()).toBe(50_200);
    expect(onTick).toHaveBeenCalledTimes(1);
    leave();
    clock.adopt(60_000);
    expect(onTick).toHaveBeenCalledTimes(1);
  });
});

describe("nowReader", () => {
  it("gives the very same object until its content changes", () => {
    let tick = 0;
    const read = nowReader(
      { tick: () => tick },
      (nowMs) => ({ ready: nowMs >= 500 }),
      sameContent,
      () => null,
    );
    const first = read();
    tick = 250;
    expect(read()).toBe(first);
    tick = 500;
    expect(read()).toEqual({ ready: true });
  });

  it("goes on with what is on the screen when the question is asked again", () => {
    const shown = { value: { ready: false } };
    const read = nowReader(
      { tick: () => 0 },
      () => ({ ready: false }),
      sameContent,
      () => shown,
    );
    expect(read()).toBe(shown.value);
  });
});
