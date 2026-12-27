import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { COMFORT_LEVELS, findCustomer, findFurniture, findRecipe, findSupply, findSurface, RELEASES } from "..";

describe("releases", () => {
  it("count down one by one, newest first, to the early ones", () => {
    const [latest] = RELEASES;
    expect(RELEASES.map(({ version }) => version)).toEqual(RELEASES.map((_, i) => latest.version - i));
    expect(RELEASES.at(-1)?.version).toBe(-3);
    const dates = RELEASES.map(({ date }) => date);
    expect(dates).toEqual(dates.toSorted().toReversed());
  });

  it("have a real date and something to tell", () => {
    for (const { version, date, title, notes } of RELEASES) {
      expect(new Date(`${date}T00:00Z`).toISOString().slice(0, 10), `version ${version}`).toBe(date);
      expect(title, `version ${version}`).not.toBe("");
      expect(notes.length, `version ${version}`).toBeGreaterThan(0);
    }
  });

  it("only show items of the catalog", () => {
    const items = RELEASES.flatMap(({ notes }) => notes.flatMap(({ items = [], pictures = [] }) => [...items, ...pictures]));
    const isComfort = (item: string) => COMFORT_LEVELS.some(({ key }) => key === item);
    expect(items.filter((key) => !findRecipe(key) && !findFurniture(key) && !findSurface(key) && !findSupply(key) && !isComfort(key))).toEqual([]);
  });

  it("only show characters of the cast", () => {
    const characters = RELEASES.flatMap(({ notes }) => notes.flatMap(({ character }) => character ?? []));
    expect(characters.filter((key) => !findCustomer(key))).toEqual([]);
  });

  it("only show icons that exist", () => {
    const css = readFileSync("src/shared/theme/game-ui/icons.css", "utf8");
    const icons = RELEASES.flatMap(({ notes }) => notes.flatMap(({ icon }) => icon ?? []));
    expect(icons.filter((icon) => !css.includes(`.${icon} {`))).toEqual([]);
  });

  it("are short enough to be read", () => {
    for (const { title, text } of RELEASES.flatMap(({ notes }) => notes)) {
      expect(title.length, title).toBeLessThanOrEqual(50);
      expect(text.length, title).toBeLessThanOrEqual(240);
    }
  });
});
