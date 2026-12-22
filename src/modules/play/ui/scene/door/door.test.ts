import { describe, expect, it } from "vitest";
import { Door } from "./door";

function waitFor(door: Door, who: object): number {
  for (let ms = 0; ms < 5_000; ms += 50) {
    if (door.pass(who)) return ms;
    door.step(50);
  }
  return Infinity;
}

describe("door", () => {
  it("opens all the way before letting someone pass, and closes after them", () => {
    const door = new Door();
    const ana = {};
    expect(door.pass(ana)).toBe(false);
    expect(waitFor(door, ana)).toBeGreaterThan(300);
    expect(door.openness).toBe(1);

    for (let i = 0; i < 100; i++) door.step(50);
    expect(door.openness).toBe(1);
    door.done(ana);
    for (let i = 0; i < 20; i++) door.step(50);
    expect(door.openness).toBe(0);
  });

  it("lets one person through at a time, staying open for the next", () => {
    const door = new Door();
    const [ana, bia] = [{}, {}];
    waitFor(door, ana);
    expect(door.pass(bia)).toBe(false);
    door.done(ana);
    door.step(50);
    expect(door.openness).toBe(1);
    expect(door.pass(bia)).toBe(true);
  });

  it("is not held by someone who disappeared", () => {
    const door = new Door();
    const [ana, bia] = [{}, {}];
    waitFor(door, ana);
    door.pass(bia);
    door.done(bia);
    door.done(ana);
    for (let i = 0; i < 20; i++) door.step(50);
    expect(door.openness).toBe(0);
  });
});
