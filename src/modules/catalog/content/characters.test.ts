import { describe, expect, it } from "vitest";
import { CUSTOMERS, WAITERS } from "./characters";
import { DIALOGUES } from "./dialogues";
import { maxWaitersForLevel, MAX_LEVEL } from "./progression";

const cast = [...CUSTOMERS, ...WAITERS];
const isUnique = (values: string[]) => new Set(values).size === values.length;

describe("characters and dialogues", () => {
  it("names everyone once, with a waiter for every slot", () => {
    expect(isUnique(cast.map((c) => c.key))).toBe(true);
    expect(isUnique(cast.map((c) => c.name))).toBe(true);
    expect(WAITERS.length).toBeGreaterThanOrEqual(maxWaitersForLevel(MAX_LEVEL));
  });

  it("only gives lines to characters that exist", () => {
    const speakers = new Set(["customer", "waiter", ...cast.map((c) => c.key)]);
    for (const { key, between } of DIALOGUES) for (const who of between) expect(speakers.has(who), `${key}: ${who}`).toBe(true);
    expect(isUnique(DIALOGUES.map((d) => d.key))).toBe(true);
  });

  it("fits every line in a balloon", () => {
    const lines = [...cast.flatMap((c) => Object.values(c.lines).flat()), ...DIALOGUES.flatMap((d) => d.turns)];
    for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(80);
    for (const { key, turns } of DIALOGUES) {
      expect(turns.length, key).toBeGreaterThanOrEqual(2);
      expect(turns.length, key).toBeLessThanOrEqual(4);
    }
  });
});
