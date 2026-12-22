import { describe, expect, it } from "vitest";
import { gameDay, startOfDayIn } from "./game-day";

describe("game day", () => {
  it("turns at 4 am in Brasília", () => {
    const lateNight = new Date("2026-12-23T03:59:00-03:00");
    const morning = new Date("2026-12-23T04:00:00-03:00");
    expect(gameDay(lateNight)).toBe(gameDay(new Date("2026-12-22T12:00:00-03:00")));
    expect(gameDay(morning)).toBe(gameDay(lateNight) + 1);
    expect(startOfDayIn(1, lateNight)).toEqual(morning);
    expect(startOfDayIn(1, morning)).toEqual(new Date("2026-12-24T04:00:00-03:00"));
  });
});
