import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CUSTOMERS_AWAITING_ART, DIALOGUES_AWAITING_ART } from "./cast-awaiting-art";
import { CUSTOMERS, WAITERS } from "./characters";
import { DIALOGUES } from "./dialogues";
import { EVENT_COLLECTIONS } from "./event-collections";
import { maxWaitersForLevel } from "./progression";
import { RECIPES } from "./recipes";

// Who only waits for their art follows the same rules, so moving them in is safe.
const customers = [...CUSTOMERS, ...CUSTOMERS_AWAITING_ART];
const cast = [...customers, ...WAITERS];
const eventTalk = EVENT_COLLECTIONS.flatMap(({ talk }) => talk ?? []);
const eventDialogues = eventTalk.flatMap((talk) => talk.dialogues);
const dialogues = [...DIALOGUES, ...DIALOGUES_AWAITING_ART, ...eventDialogues];
const isUnique = (values: string[]) => new Set(values).size === values.length;

describe("characters and dialogues", () => {
  it("names everyone once, with a waiter for every slot", () => {
    expect(isUnique(cast.map((c) => c.key))).toBe(true);
    expect(isUnique(cast.map((c) => c.name))).toBe(true);
    expect(WAITERS.length).toBeGreaterThanOrEqual(maxWaitersForLevel(Infinity));
  });

  it("gives everyone favorites from the first levels to the last, and every dish one to three fans", () => {
    const levelOf = new Map(RECIPES.map((r) => [r.key, r.unlockLevel]));
    for (const { key, favorites } of customers) {
      const levels = favorites.map((dish) => levelOf.get(dish) ?? NaN);
      expect([3, 4], key).toContain(levels.length);
      expect(levels[0], key).toBeLessThanOrEqual(8);
      expect(levels[1] > 8 && levels[1] < 20, key).toBe(true);
      expect(levels[2], key).toBeGreaterThanOrEqual(20);
      if (levels.length === 4) expect(levels[3], key).toBeGreaterThanOrEqual(30);
    }
    const fansOf = (people: readonly { favorites: readonly string[] }[], dish: string) =>
      people.filter(({ favorites }) => favorites.includes(dish)).length;
    for (const { key } of RECIPES) {
      expect(fansOf(CUSTOMERS, key), key).toBeGreaterThanOrEqual(1);
      // More fans than that and one dish would bring half the cast.
      expect(fansOf(customers, key), key).toBeLessThanOrEqual(3);
    }
  });

  it("only gives lines to characters that exist", () => {
    const speakersIn = (people: readonly { key: string }[]) => new Set(["customer", "waiter", ...people.map((c) => c.key)]);
    const strangers = (list: typeof DIALOGUES, known: Set<string>) =>
      list.filter(({ between }) => !between.every((who) => known.has(who))).map((d) => d.key);
    expect(strangers(DIALOGUES, speakersIn([...CUSTOMERS, ...WAITERS]))).toEqual([]);
    expect(strangers(eventDialogues, speakersIn([...CUSTOMERS, ...WAITERS]))).toEqual([]);
    const known = new Set(cast.map((c) => c.key));
    expect(eventTalk.flatMap(({ lines }) => Object.keys(lines)).filter((key) => !known.has(key))).toEqual([]);
    expect(strangers(DIALOGUES_AWAITING_ART, speakersIn(cast))).toEqual([]);
    expect(isUnique(dialogues.map((d) => d.key))).toBe(true);
  });

  it("gives everyone somebody to talk to", () => {
    const met = new Set(
      dialogues.filter(({ between }) => !between.some((who) => who === "customer" || who === "waiter")).flatMap((d) => d.between),
    );
    expect(cast.filter(({ key }) => !met.has(key)).map(({ key }) => key)).toEqual([]);
  });

  it("brings people in as soon as their art is ready, never before", () => {
    const poses = ["frente", "costas"].flatMap((view) => ["", "_passo_1", "_passo_2", "_sentado"].map((pose) => view + pose));
    const hasArt = ({ key }: { key: string }) =>
      poses.every((pose) => existsSync(path.join(process.cwd(), "public/sprites/actors", key, `${key}_${pose}.webp`)));
    expect(CUSTOMERS.filter((c) => !hasArt(c)).map((c) => c.key)).toEqual([]);
    expect(CUSTOMERS_AWAITING_ART.filter(hasArt).map((c) => c.key)).toEqual([]);
  });

  it("fits every line in a balloon", () => {
    const eventLines = eventTalk.flatMap(({ lines }) => Object.values(lines).flatMap((moments) => Object.values(moments).flat()));
    const lines = [...cast.flatMap((c) => Object.values(c.lines).flat()), ...eventLines, ...dialogues.flatMap((d) => d.turns)];
    for (const line of lines) expect(line.length, line).toBeLessThanOrEqual(80);
    for (const { key, turns } of dialogues) {
      expect(turns.length, key).toBeGreaterThanOrEqual(2);
      expect(turns.length, key).toBeLessThanOrEqual(4);
    }
  });
});
